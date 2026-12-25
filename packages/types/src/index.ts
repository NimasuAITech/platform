// ─── Roles (defined first, referenced by NavItem / SettingsTab) ──────────────

export type TenantStatus = "trial" | "active" | "suspended" | "cancelled";
export type TenantRole = "owner" | "admin" | "member";
export type PlatformRole = "super-admin" | "operator";
export type InstitutionType = "k12" | "higher_ed" | "tutoring" | "corporate";

export type EduRole =
  | "institution_admin"
  | "teacher"
  | "student"
  | "guardian"
  | "manager";

export type QkRole =
  | "factory_admin"
  | "production_manager"
  | "sales"
  | "purchase"
  | "store_keeper"
  | "quality_inspector"
  | "operator";

// ─── Module System ──────────────────────────────────────────────────────────

export type ModuleCategory = "platform" | "vertical";
export type ModuleStatus = "active" | "disabled" | "installing" | "failed";

export interface NavItem {
  id: string;
  label: string;
  href: string;
  icon?: string;
  allowedRoles?: string[];
  requiredRole?: TenantRole | EduRole | QkRole;
  badge?: string;
}

export interface SettingsTab {
  id: string;
  label: string;
  href: string;
  allowedRoles?: string[];
  requiredRole?: TenantRole | EduRole | QkRole;
}

export interface AdminTab {
  id: string;
  label: string;
  href: string;
}

export interface ModuleManifest {
  id: string;
  name: string;
  version: string;
  category: ModuleCategory;
  description?: string;
  /** Module IDs that must be active before this one can be installed */
  dependsOn?: string[];
  navItems?: NavItem[];
  settingsTabs?: SettingsTab[];
  adminTabs?: AdminTab[];
  /** Drizzle table names owned by this module (for documentation/tooling) */
  dbTables?: string[];
  webhookEvents?: string[];
  apiPrefix?: string;
  onInstall?: (tenantId: string) => Promise<void>;
  onUninstall?: (tenantId: string) => Promise<void>;
}

// ─── Tenant ──────────────────────────────────────────────────────────────────

export interface TenantContext {
  id: string;
  slug: string;
  name: string;
  status: TenantStatus;
  planId: string;
  activeModules: string[];
  metadata: {
    institutionType?: InstitutionType;
    [key: string]: unknown;
  };
}

export interface TenantUser {
  id: string;
  email: string;
  name: string;
  avatarUrl: string | null;
  tenantRole: TenantRole;
  platformRole?: PlatformRole;
}

// ─── Education Roles ──────────────────────────────────────────────────────────

export interface EduUser extends TenantUser {
  eduRoles: EduRole[];
}

// ─── Quickito Roles ───────────────────────────────────────────────────────────

export interface QkUser extends TenantUser {
  qkRoles: QkRole[];
}

// Manufacturer / seller identity captured at provisioning and editable in
// Settings. Rendered as the seller block on every Quickito document.
export interface CompanyProfileInput {
  legalName: string;
  tradeName?: string;
  plantName?: string;
  addressLine1?: string;
  addressLine2?: string;
  city?: string;
  state?: string;
  stateCode?: string;
  pincode?: string;
  country?: string;
  gstin?: string;
  pan?: string;
  phone?: string;
  email?: string;
  website?: string;
  bankName?: string;
  bankAccountNo?: string;
  bankIfsc?: string;
  bankBranch?: string;
  defaultTerms?: string;
  policies?: string;
  logoFileId?: string;
}

// ─── Quickito Documents (quotation / PO / invoice / dispatch / e-way bill) ──────
// Shared shape fed to the single document renderer so every document type reuses
// one seller block + line-item + GST-breakup layout.

export interface QkDocumentParty {
  name: string;
  gstin?: string;
  address?: string;
  stateCode?: string;
  phone?: string;
  email?: string;
}

export interface QkDocumentSeller extends QkDocumentParty {
  legalName: string;
  logoUrl?: string;
  bankName?: string;
  bankAccountNo?: string;
  bankIfsc?: string;
  bankBranch?: string;
}

export interface QkDocumentLine {
  description: string;
  hsn?: string;
  qty: number;
  uom?: string;
  rate: number;
  /** Per-line tax rate as a percentage, e.g. 18 for 18%. */
  taxRate?: number;
}

export type QkDocumentType =
  | "quotation"
  | "purchase_order"
  | "invoice"
  | "delivery_note"
  | "eway_bill";

export interface QkDocument {
  type: QkDocumentType;
  /** Display title, e.g. "Tax Invoice", "Quotation". */
  title: string;
  /** Human number, e.g. "QT-2026-001". */
  number: string;
  date: string;
  seller: QkDocumentSeller;
  buyer: QkDocumentParty;
  lines: QkDocumentLine[];
  /** Freeform notes / validity / delivery terms. */
  notes?: string;
  terms?: string;
  currency?: string;
  /** Compliance fields (populated in later phases; rendered when present). */
  irn?: string;
  ewayBillNo?: string;
}


// ─── Feature Flags ────────────────────────────────────────────────────────────

export const FEATURE_FLAGS = [
  "has_saml",
  "has_custom_domain",
  "has_custom_css",
  "has_ai_features",
  "has_advanced_analytics",
] as const;

export type FeatureFlag = (typeof FEATURE_FLAGS)[number];

// ─── Vertical Config ──────────────────────────────────────────────────────────

// Root `<id>.vertical.json` files are the source of truth for build/run scoping.
// Each vertical is a self-contained unit: its `dbSchema` bundles a copy of the
// platform base tables plus that vertical's module tables, and `packages` lists
// every workspace package that should be built/dev'd/deployed for it.
export interface VerticalConfig {
  id: string;
  name: string;
  dbSchema: string;
  packages: string[];
  schemaFiles: string[];
  featureFlags: FeatureFlag[];
  moduleIds: string[];
  /** Folder (relative to packages/db) holding this vertical's Drizzle migration
   *  journal + snapshot. Defaults to ./drizzle when omitted. */
  migrationsDir?: string;
  /** Path (repo-relative) to the vertical's active-vertical.ts, copied into
   *  apps/web/lib/active-vertical.ts by the skeleton sync step. */
  shimFile?: string;
  /** Directory (repo-relative) of dashboard/api route stubs the skeleton sync
   *  copies into apps/web (routes/dashboard/** and routes/api/**). */
  routesDir?: string;
}

// ─── Payments ────────────────────────────────────────────────────────────────

export type PaymentProviderName = "stripe" | "razorpay" | "paddle";

export type BillingModel = "flat" | "per_seat" | "usage" | "marketplace";

export type SubscriptionStatus =
  | "trialing"
  | "active"
  | "past_due"
  | "cancelled";

export interface NormalizedPaymentEvent {
  type:
    | "subscription.created"
    | "subscription.updated"
    | "subscription.cancelled"
    | "payment.succeeded"
    | "payment.failed"
    | "trial.ending";
  provider: PaymentProviderName;
  tenantId: string;
  subscriptionId?: string;
  customerId?: string;
  metadata: Record<string, unknown>;
  raw: unknown;
}

// ─── File Service ─────────────────────────────────────────────────────────────

export type FileProvider = "r2" | "cloudflare_images" | "mux";
export type FileType = "document" | "image" | "video";
export type FileAccess = "private" | "public";

export interface FileAsset {
  id: string;
  tenantId: string;
  moduleId: string;
  provider: FileProvider;
  key: string;
  filename: string;
  mimeType: string;
  sizeBytes: number;
  publicUrl: string | null;
  metadata: Record<string, unknown>;
  createdAt: Date;
}

// ─── API Response types ───────────────────────────────────────────────────────

export interface ApiResponse<T> {
  data: T;
}

export interface ApiError {
  error: string;
  code?: string;
  statusCode: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  nextCursor: string | null;
  hasMore: boolean;
}

