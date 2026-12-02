export type BusinessType =
  | "Private Limited"
  | "Public Limited"
  | "LLP"
  | "Partnership"
  | "Proprietorship"
  | "Other";

export interface GstBusiness {
  gstin: string;
  tradeName: string;
  legalName: string;
  businessType: BusinessType;
  city: string;
  state: string;
  pan: string;
  status: string;
  phoneMasked: string;
  emailMasked?: string;
  address?: string;
  registrationDate?: string;
  /** Promoter / founder names when GST Advanced returns them. */
  promoters?: string[];
  /** CIN when known from MCA / demo registry. */
  cin?: string;
  /** Directors from Signatory / DIN demo (or live when scoped). */
  directors?: Array<{
    name: string;
    designation: string;
    din?: string;
  }>;
}

export interface NameSearchMatch {
  gstin: string;
  tradeName: string;
  legalName: string;
  state: string;
  city: string;
  businessType: BusinessType;
}

export interface RegisteredUser {
  id: string;
  gstin: string;
  pan: string;
  legalName: string;
  tradeName: string;
  email?: string;
  createdAt: string;
}

export interface CacheEntry<T> {
  data: T;
  cachedAt: number;
  expiresAt: number;
}

export interface ConsentRecord {
  id: string;
  query: string;
  consentedAt: string;
  ip?: string;
}

export interface OnboardingSession {
  consentId?: string;
  business: GstBusiness | null;
  gstVerified: boolean;
  otpClientId?: string;
  skippedOtp: boolean;
  noGst: boolean;
  claimMode: boolean;
  cin?: string;
  cinMatched?: boolean;
  mcaOrderId?: string;
  details: OnboardingDetails;
}

export interface OnboardingDetails {
  tradeName: string;
  legalName: string;
  businessType: BusinessType | "";
  gstin: string;
  pan: string;
  city: string;
  state: string;
  address: string;
  cin: string;
  contactName: string;
  contactEmail: string;
  contactPhone: string;
}

export type OnboardingStep =
  | "find"
  | "confirm"
  | "verify"
  | "claim"
  | "details"
  | "done";

export const COMPANY_TYPES_NEEDING_CIN: BusinessType[] = [
  "Private Limited",
  "Public Limited",
  "LLP",
];

export function extractPanFromGstin(gstin: string): string {
  const normalized = gstin.trim().toUpperCase();
  if (normalized.length < 12) return "";
  return normalized.slice(2, 12);
}

export function isGstinFormat(value: string): boolean {
  const v = value.trim().toUpperCase();
  // 15-char GSTIN: 2 digit state + 10 char PAN + 1 entity + 1 Z + 1 checksum
  return /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/.test(v);
}

export function needsCin(businessType: BusinessType | ""): boolean {
  return COMPANY_TYPES_NEEDING_CIN.includes(businessType as BusinessType);
}

export function emptyDetails(): OnboardingDetails {
  return {
    tradeName: "",
    legalName: "",
    businessType: "",
    gstin: "",
    pan: "",
    city: "",
    state: "",
    address: "",
    cin: "",
    contactName: "",
    contactEmail: "",
    contactPhone: "",
  };
}

export function detailsFromBusiness(b: GstBusiness): OnboardingDetails {
  return {
    tradeName: b.tradeName,
    legalName: b.legalName,
    businessType: b.businessType,
    gstin: b.gstin,
    pan: b.pan || extractPanFromGstin(b.gstin),
    city: b.city,
    state: b.state,
    address: b.address || "",
    cin: "",
    contactName: "",
    contactEmail: "",
    contactPhone: "",
  };
}
