import type { GstBusiness } from "./types";

export type OnboardingRole = "startup" | "investor" | "vendor";

/**
 * Onboarding wizard steps (then the dashboard).
 * find    - search by GSTIN or company name
 * confirm - "Is this you?" card with the registry details
 * verify  - GST OTP to prove ownership (skippable)
 * details - no-GST path: basic company details, then dashboard
 */
export type StepKey = "find" | "confirm" | "verify" | "details";

/** Dashboard profile sections (opened from the dashboard cards) */
export type SectionKey =
  | "kyc"
  | "company"
  | "investment"
  | "documents"
  | "interests"
  | "services"
  | "media";

export const onboardingConfig: Record<OnboardingRole, StepKey[]> = {
  investor: ["find", "confirm", "verify"],
  startup: ["find", "confirm", "verify"],
  vendor: ["find", "confirm", "verify"],
};

export const dashboardSectionsConfig: Record<OnboardingRole, SectionKey[]> = {
  startup: ["kyc", "company", "investment", "documents", "interests"],
  investor: ["kyc", "company", "investment", "documents", "interests"],
  vendor: ["kyc", "company", "services", "media"],
};

export const SECTION_LABELS: Record<SectionKey, string> = {
  kyc: "KYC Details",
  company: "Company Details",
  investment: "Investment Details",
  documents: "Documents",
  interests: "Interests",
  services: "Service Details",
  media: "Media",
};

export const isValidRole = (v: string): v is OnboardingRole =>
  v === "startup" || v === "investor" || v === "vendor";

export const isValidStep = (v: string): v is StepKey =>
  ["find", "confirm", "verify", "details"].includes(v);

export const isValidSection = (v: string): v is SectionKey =>
  ["kyc", "company", "investment", "documents", "interests", "services", "media"].includes(
    v,
  );

export function stepProgress(role: OnboardingRole, step: StepKey): number {
  const steps = onboardingConfig[role];
  const idx = steps.indexOf(step);
  if (idx < 0) return 0;
  return (idx + 1) / steps.length;
}

/** Map a GST registry record onto the profile fields the dashboard sections use. */
export function profileFromGstBusiness(
  b: GstBusiness,
): Partial<OnboardingData> {
  const nature =
    NATURE_OF_ENTITY.find((n) =>
      n
        .toLowerCase()
        .includes(String(b.businessType).toLowerCase().split(" ")[0]),
    ) ?? "";
  const regYear = (b.registrationDate || "").slice(0, 4);
  const foundersFromApi =
    b.promoters && b.promoters.length > 0
      ? b.promoters.map((name, i) => ({
          id: `p${i + 1}`,
          name,
          designation: i === 0 ? "Founder" : "Co-founder",
        }))
      : undefined;
  return {
    gstin: b.gstin,
    gstVerified: false,
    companyName: b.tradeName || b.legalName,
    entityName: b.legalName || b.tradeName,
    country: "India",
    foundingYear: /^\d{4}$/.test(regYear) ? regYear : undefined,
    city: b.city || undefined,
    state: b.state || undefined,
    pan: b.pan || undefined,
    address: b.address || undefined,
    natureOfEntity: nature || undefined,
    phoneMasked: b.phoneMasked || undefined,
    ...(foundersFromApi ? { founders: foundersFromApi } : {}),
    gstBusiness: b,
  };
}

export type UploadedDoc = {
  id: string;
  name: string;
  sizeLabel: string;
  dateLabel: string;
};

export type Founder = {
  id: string;
  name: string;
  designation: string;
  photoName?: string;
};

export type OnboardingData = {
  email?: string;
  displayName?: string;
  role?: OnboardingRole;
  country?: string;
  linkedInUsername?: string;
  companyName?: string;
  entityName?: string;
  website?: string;
  city?: string;
  state?: string;
  pan?: string;
  cin?: string;
  address?: string;
  logoName?: string;
  foundingYear?: string;
  serviceAreas?: string[];
  employees?: string;
  founders?: Founder[];
  vendorType?: string;
  industries?: string[];
  services?: string[];
  portfolioLink?: string;
  startingFee?: string;
  lookingFor?: string[];
  interests?: string[];
  investorStage?: string[];
  industryPreferences?: string[];
  budgetMin?: number;
  budgetMax?: number;
  fundingStage?: string;
  turnover?: string;
  turnoverYear?: string;
  valuation?: string;
  fundraisingGoal?: string;
  monthlyActiveUsers?: string;
  revenueFigures?: string;
  notableMetrics?: string;
  pitchDeckName?: string;
  startupStagePreference?: string[];
  numberOfInvestments?: string;
  notableInvestments?: string;
  startupSector?: string;
  businessStage?: string;
  natureOfEntity?: string;
  typeOfInvestor?: string;
  investmentGeography?: string[];
  gstin?: string;
  gstVerified?: boolean;
  gstBusiness?: GstBusiness;
  gstDuplicate?: boolean;
  noGst?: boolean;
  /** Set when KYC Details has been saved; unlocks dashboard matches. */
  kycSaved?: boolean;
  /** Set when Company Details has been saved; unlocks the later profile tabs. */
  companySaved?: boolean;
  /** Company Description panel */
  companyDescMode?: "template" | "custom";
  companyDescManualText?: string;
  companyDescSavedText?: string;
  companyDescSavedAt?: string;
  founderBackground?: string;
  problemStatement?: string;
  solution?: string;
  mvpOrPrototype?: string;
  awards?: string;
  ipStatus?: string;
  equityPercent?: string;
  useOfFundsBreakdown?: string;
  investmentEntity?: string;
  strategicValue?: string;
  engagementStyle?: string;
  advisorySupport?: string;
  decisionCycle?: string;
  vendorYear?: string;
  vendorExperience?: string;
  vendorStartupCount?: string;
  usps?: string;
  pricingModel?: string;
  aadhaar?: string;
  aadhaarVerified?: boolean;
  registeredTaxId?: string;
  phoneMasked?: string;
  documents?: UploadedDoc[];
};

export const INTEREST_OPTIONS = [
  "Other start-up",
  "Investors",
  "Incubators",
  "Mentors",
  "Accelerators",
  "Third Party Vendor preference - Including Funding",
] as const;

export function interestLabel(key: string): string {
  const labels: Record<string, string> = {
    Mentors: "Mentors/Fractional CEOs",
    Incubators: "Incubators/Incubator Centres",
    "Third Party Vendor preference - Including Funding": "Strategic Partners",
  };
  return labels[key] ?? key;
}

export const INVESTMENT_COUNT_OPTIONS = ["1-5", "6-10", "11-25", "25+"];

export const LOOKING_FOR_OPTIONS = [
  { key: "Other start-up", label: "Other start-up" },
  { key: "Investors", label: "Investors" },
  { key: "Incubators", label: "Incubators/Incubator Centres" },
  { key: "Mentors", label: "Mentors/Fractional CEOs" },
  { key: "Accelerators", label: "Accelerators" },
  {
    key: "Third Party Vendor preference - Including Funding",
    label: "Strategic Partners",
  },
] as const;

export const NATURE_OF_ENTITY = [
  "Sole Proprietorship",
  "Partnership",
  "Private Limited Company",
  "Public Limited Company",
  "Limited Liability Partnership (LLP)",
  "One Person Company (OPC)",
];

export const BUSINESS_STAGES = ["Idea", "MVP", "Revenue", "Scaling"];

export const FUNDING_STAGES = [
  "Early Stage",
  "Pre-seed",
  "Seed",
  "Angel",
  "Series A",
  "Series B",
  "Series C",
  "Growth",
  "IPO / Public",
];

export const STARTUP_SECTORS = [
  "FinTech",
  "HealthTech",
  "EdTech",
  "SaaS",
  "E-commerce",
  "AI / ML",
  "Climate Tech",
  "Consumer",
  "Enterprise",
  "Other",
];

export const INVESTOR_TYPES = [
  "Angel Investor",
  "Venture Capital",
  "Family Office",
  "Corporate VC",
  "PE Fund",
  "Accelerator / Incubator",
];

export const GEOGRAPHIES = [
  "India",
  "Southeast Asia",
  "Middle East",
  "USA",
  "Europe",
  "Global",
];

export const VENDOR_TYPES = [
  "Legal",
  "Accounting",
  "Marketing",
  "Technology",
  "HR / Talent",
  "Fundraising Advisory",
  "Other",
];

export const COUNTRIES = [
  { name: "India", code: "in" },
  { name: "United States", code: "us" },
  { name: "United Arab Emirates", code: "ae" },
  { name: "Singapore", code: "sg" },
  { name: "United Kingdom", code: "gb" },
];

export const FY_YEARS = ["FY 2023", "FY 2024", "FY 2025", "FY 2026"];

export const FOUNDING_YEARS = Array.from({ length: 37 }, (_, i) =>
  String(2026 - i),
);

export const EMPLOYEE_COUNTS = ["0-5", "6-10", "11-50", "51+"];

export const SERVICE_AREAS = [
  "India",
  "Asia",
  "Europe",
  "North America",
  "Middle East",
  "Global",
];
