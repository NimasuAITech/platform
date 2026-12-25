import { S3Client, PutObjectCommand, DeleteObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl as awsGetSignedUrl } from "@aws-sdk/s3-request-presigner";
import { GetObjectCommand } from "@aws-sdk/client-s3";
import { withTenant, db } from "@nimasu/db-core";
import { fileAssets, storageUsage } from "@nimasu/db-core";
import { eq, and, sql } from "drizzle-orm";
import { env } from "@nimasu/config";
import type { FileAsset, ModuleManifest } from "@nimasu/types";

const r2Client = new S3Client({
  region: "auto",
  endpoint: `https://${env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
  credentials: {
    accessKeyId: env.R2_ACCESS_KEY_ID,
    secretAccessKey: env.R2_SECRET_ACCESS_KEY,
  },
});

export interface UploadParams {
  tenantId: string;
  moduleId: string;
  key: string;
  body: Buffer | Uint8Array | string;
  filename: string;
  mimeType: string;
  access?: "private" | "public";
}

export async function uploadFile(params: UploadParams): Promise<FileAsset> {
  const { tenantId, moduleId, key, body, filename, mimeType, access = "private" } = params;
  const sizeBytes = Buffer.byteLength(body as Buffer);

  await r2Client.send(
    new PutObjectCommand({
      Bucket: env.R2_BUCKET_NAME,
      Key: key,
      Body: body,
      ContentType: mimeType,
    })
  );

  const publicUrl = access === "public" ? `${env.R2_PUBLIC_URL}/${key}` : null;

  const [asset] = await withTenant(tenantId, async (tx) => {
    const [row] = await tx.insert(fileAssets).values({
      tenantId,
      moduleId,
      provider: "r2",
      key,
      filename,
      mimeType,
      sizeBytes,
      access,
      publicUrl,
    }).returning();

    // Update storage usage counter
    await tx.insert(storageUsage)
      .values({ tenantId, totalBytes: sizeBytes })
      .onConflictDoUpdate({
        target: storageUsage.tenantId,
        set: { totalBytes: sql`${storageUsage.totalBytes} + ${sizeBytes}`, updatedAt: new Date() },
      });

    return [row!];
  });

  return {
    id: asset.id,
    tenantId: asset.tenantId,
    moduleId: asset.moduleId,
    provider: asset.provider as "r2",
    key: asset.key,
    filename: asset.filename,
    mimeType: asset.mimeType,
    sizeBytes: Number(asset.sizeBytes),
    publicUrl: asset.publicUrl,
    metadata: asset.metadata as Record<string, unknown>,
    createdAt: asset.createdAt,
  };
}

export async function getSignedUrl(
  assetId: string,
  tenantId: string,
  ttlSeconds = 3600
): Promise<string> {
  const asset = await withTenant(tenantId, async (tx) => {
    return tx.query.fileAssets.findFirst({
      where: and(
        eq(fileAssets.id, assetId),
        eq(fileAssets.tenantId, tenantId)
      ),
    });
  });

  if (!asset) throw new Error("Asset not found or access denied");

  const command = new GetObjectCommand({
    Bucket: env.R2_BUCKET_NAME,
    Key: asset.key,
  });

  return awsGetSignedUrl(r2Client, command, { expiresIn: ttlSeconds });
}

export async function deleteFile(assetId: string, tenantId: string): Promise<void> {
  const asset = await withTenant(tenantId, async (tx) => {
    return tx.query.fileAssets.findFirst({
      where: and(
        eq(fileAssets.id, assetId),
        eq(fileAssets.tenantId, tenantId)
      ),
    });
  });

  if (!asset) throw new Error("Asset not found or access denied");

  await r2Client.send(
    new DeleteObjectCommand({
      Bucket: env.R2_BUCKET_NAME,
      Key: asset.key,
    })
  );

  await withTenant(tenantId, async (tx) => {
    await tx.delete(fileAssets).where(eq(fileAssets.id, assetId));
    await tx.update(storageUsage)
      .set({
        totalBytes: sql`GREATEST(0, ${storageUsage.totalBytes} - ${asset.sizeBytes})`,
        updatedAt: new Date(),
      })
      .where(eq(storageUsage.tenantId, tenantId));
  });
}

export const fileServiceManifest: ModuleManifest = {
  id: "file-service",
  name: "File Service",
  version: "1.0.0",
  category: "platform",
  settingsTabs: [
    {
      id: "storage",
      label: "Storage",
      href: "/settings/storage",
      requiredRole: "admin",
    },
  ],
  dbTables: ["file_assets", "storage_usage"],
};

