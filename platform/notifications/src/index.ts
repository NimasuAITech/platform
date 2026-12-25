import { Resend } from "resend";
import { env } from "@nimasu/config";
import type { ModuleManifest } from "@nimasu/types";

const resend = new Resend(env.RESEND_API_KEY);

export interface SendEmailParams {
  to: string | string[];
  subject: string;
  react: React.ReactElement;
  from?: string;
  replyTo?: string;
}

export async function sendEmail({
  to,
  subject,
  react,
  from,
  replyTo,
}: SendEmailParams): Promise<void> {
  await resend.emails.send({
    from: from ?? `${env.RESEND_FROM_NAME} <${env.RESEND_FROM_EMAIL}>`,
    ...(replyTo !== undefined ? { reply_to: replyTo } : {}),
    to: Array.isArray(to) ? to : [to],
    subject,
    react,
  });
}

export async function sendWelcomeEmail(params: {
  to: string;
  name: string;
  tenantName: string;
  loginUrl: string;
}): Promise<void> {
  const { WelcomeEmail } = await import("./emails/welcome");
  await sendEmail({
    to: params.to,
    subject: `Welcome to ${params.tenantName}`,
    react: WelcomeEmail(params),
  });
}

export async function sendMemberInviteEmail(params: {
  to: string;
  inviterName: string;
  tenantName: string;
  inviteUrl: string;
}): Promise<void> {
  const { MemberInviteEmail } = await import("./emails/member-invite");
  await sendEmail({
    to: params.to,
    subject: `You've been invited to ${params.tenantName}`,
    react: MemberInviteEmail(params),
  });
}

export async function sendTrialExpiryEmail(params: {
  to: string;
  name: string;
  tenantName: string;
  daysLeft: number;
  upgradeUrl: string;
}): Promise<void> {
  const { TrialExpiryEmail } = await import("./emails/trial-expiry");
  await sendEmail({
    to: params.to,
    subject: `Your ${params.tenantName} trial expires in ${params.daysLeft} days`,
    react: TrialExpiryEmail(params),
  });
}

export const notificationsManifest: ModuleManifest = {
  id: "notifications",
  name: "Notifications",
  version: "1.0.0",
  category: "platform",
  webhookEvents: ["notification.sent"],
  dbTables: [],
};

