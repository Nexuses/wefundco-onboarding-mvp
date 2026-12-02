import type { GstBusiness, NameSearchMatch, RegisteredUser } from "./types";

/** Director / signatory row shaped like Surepass Signatory + DIN APIs. */
export type MockSignatory = {
  name: string;
  designation: string;
  din?: string;
};

export type MockCinRecord = {
  companyName: string;
  cin: string;
  status: string;
  incorporationDate?: string;
  directors: MockSignatory[];
};

export const MOCK_BUSINESSES: GstBusiness[] = [
  {
    gstin: "29AABCU9603R1ZM",
    tradeName: "Nimbus Tech Solutions",
    legalName: "NIMBUS TECH SOLUTIONS PRIVATE LIMITED",
    businessType: "Private Limited",
    city: "Bengaluru",
    state: "Karnataka",
    pan: "AABCU9603R",
    status: "Active",
    phoneMasked: "98•••••12",
    emailMasked: "acc••••@nimbustech.in",
    address: "12th Floor, Prestige Tech Park, Bellandur, Bengaluru, Karnataka 560103",
    registrationDate: "2019-04-12",
    promoters: ["Asha Mehra", "Rohan Kapoor"],
  },
  {
    gstin: "27AABCU9603R1Z2",
    tradeName: "Nimbus Tech Solutions",
    legalName: "NIMBUS TECH SOLUTIONS PRIVATE LIMITED",
    businessType: "Private Limited",
    city: "Mumbai",
    state: "Maharashtra",
    pan: "AABCU9603R",
    status: "Active",
    phoneMasked: "98•••••12",
    emailMasked: "acc••••@nimbustech.in",
    address: "Unit 401, Bandra Kurla Complex, Mumbai, Maharashtra 400051",
    registrationDate: "2020-08-01",
    promoters: ["Asha Mehra", "Rohan Kapoor"],
  },
  {
    gstin: "07AAGCM8742H1Z5",
    tradeName: "GreenLeaf Organics",
    legalName: "GREENLEAF ORGANICS LLP",
    businessType: "LLP",
    city: "New Delhi",
    state: "Delhi",
    pan: "AAGCM8742H",
    status: "Active",
    phoneMasked: "91•••••44",
    emailMasked: "ops••••@greenleaf.co",
    address: "B-22, Okhla Industrial Area Phase II, New Delhi 110020",
    registrationDate: "2021-01-20",
    promoters: ["Neha Sharma", "Vikram Sethi"],
  },
  {
    gstin: "33AAACR5055K1Z8",
    tradeName: "Coastal Apparel",
    legalName: "COASTAL APPAREL PRIVATE LIMITED",
    businessType: "Private Limited",
    city: "Chennai",
    state: "Tamil Nadu",
    pan: "AAACR5055K",
    status: "Active",
    phoneMasked: "94•••••67",
    address: "45 Anna Salai, Chennai, Tamil Nadu 600002",
    registrationDate: "2017-11-03",
    promoters: ["Lakshmi Iyer", "Arjun Nair"],
  },
  {
    gstin: "09AADCS0472N1ZX",
    tradeName: "Sunrise Traders",
    legalName: "SUNRISE TRADERS",
    businessType: "Proprietorship",
    city: "Lucknow",
    state: "Uttar Pradesh",
    pan: "AADCS0472N",
    status: "Active",
    phoneMasked: "87•••••09",
    address: "12 Aminabad Road, Lucknow, UP 226018",
    registrationDate: "2015-06-18",
    promoters: ["Ramesh Gupta"],
  },
  {
    gstin: "24AAECP1234F1Z9",
    tradeName: "PixelCraft Studio",
    legalName: "PIXELCRAFT STUDIO PRIVATE LIMITED",
    businessType: "Private Limited",
    city: "Ahmedabad",
    state: "Gujarat",
    pan: "AAECP1234F",
    status: "Active",
    phoneMasked: "99•••••31",
    address: "SG Highway, Ahmedabad, Gujarat 380015",
    registrationDate: "2022-03-09",
    promoters: ["Priya Desai", "Karan Shah"],
  },
];

/** Pre-registered business for claim-flow demo (GreenLeaf). */
export const MOCK_REGISTERED_USERS: RegisteredUser[] = [
  {
    id: "usr_demo_001",
    gstin: "07AAGCM8742H1Z5",
    pan: "AAGCM8742H",
    legalName: "GREENLEAF ORGANICS LLP",
    tradeName: "GreenLeaf Organics",
    email: "founder@greenleaf.co",
    createdAt: "2025-09-14T10:00:00.000Z",
  },
];

/** CIN / MCA company-details demo (Surepass CIN API shape). Explicit lookup only. */
export const MOCK_CIN_MAP: Record<string, MockCinRecord> = {
  U72900KA2019PTC123456: {
    companyName: "NIMBUS TECH SOLUTIONS PRIVATE LIMITED",
    cin: "U72900KA2019PTC123456",
    status: "Active",
    incorporationDate: "2019-04-12",
    directors: [
      { name: "Asha Mehra", designation: "Director", din: "01234567" },
      { name: "Rohan Kapoor", designation: "Managing Director", din: "07654321" },
    ],
  },
  "AAG-1234": {
    companyName: "GREENLEAF ORGANICS LLP",
    cin: "AAG-1234",
    status: "Active",
    incorporationDate: "2021-01-20",
    directors: [
      { name: "Neha Sharma", designation: "Designated Partner", din: "08881234" },
      { name: "Vikram Sethi", designation: "Designated Partner", din: "08885678" },
    ],
  },
  U18101TN2017PTC654321: {
    companyName: "COASTAL APPAREL PRIVATE LIMITED",
    cin: "U18101TN2017PTC654321",
    status: "Active",
    incorporationDate: "2017-11-03",
    directors: [
      { name: "Lakshmi Iyer", designation: "Director", din: "02345678" },
      { name: "Arjun Nair", designation: "Director", din: "03456789" },
    ],
  },
  U72200GJ2022PTC111222: {
    companyName: "PIXELCRAFT STUDIO PRIVATE LIMITED",
    cin: "U72200GJ2022PTC111222",
    status: "Active",
    incorporationDate: "2022-03-09",
    directors: [
      { name: "Priya Desai", designation: "Director", din: "04567890" },
      { name: "Karan Shah", designation: "Director", din: "05678901" },
    ],
  },
  // Wrong company - used to demo CIN mismatch
  U74999MH2010PTC999888: {
    companyName: "SOME OTHER COMPANY PRIVATE LIMITED",
    cin: "U74999MH2010PTC999888",
    status: "Active",
    directors: [
      { name: "Other Director", designation: "Director", din: "01111111" },
    ],
  },
};

export function searchByName(query: string): NameSearchMatch[] {
  const q = query.trim().toLowerCase();
  if (q.length < 2) return [];

  return MOCK_BUSINESSES.filter(
    (b) =>
      b.tradeName.toLowerCase().includes(q) ||
      b.legalName.toLowerCase().includes(q),
  ).map((b) => ({
    gstin: b.gstin,
    tradeName: b.tradeName,
    legalName: b.legalName,
    state: b.state,
    city: b.city,
    businessType: b.businessType,
  }));
}

export function findByGstin(gstin: string): GstBusiness | null {
  const g = gstin.trim().toUpperCase();
  return MOCK_BUSINESSES.find((b) => b.gstin === g) ?? null;
}

export function findCinRecord(cin: string): MockCinRecord | null {
  const key = cin.trim().toUpperCase();
  return MOCK_CIN_MAP[key] ?? MOCK_CIN_MAP[cin.trim()] ?? null;
}

export function findSignatories(cin: string): MockSignatory[] {
  return findCinRecord(cin)?.directors ?? [];
}

/**
 * Sandbox fallback when Surepass GST is down / balance exhausted.
 * Known mock GSTINs only - no CIN / signatory autofill.
 */
export function demoBusinessForGstin(gstin: string): GstBusiness | null {
  const known = findByGstin(gstin);
  return known ? { ...known } : null;
}

export function isDemoGstin(gstin: string): boolean {
  return Boolean(findByGstin(gstin));
}

/** Single WeFundCo demo GSTIN used in the one-click find / verify flow. */
export const DEMO_GSTIN = "29AABCU9603R1ZM";

/** Unique demo GST rows for UI chips (gstin + trade name). */
export const DEMO_GSTIN_OPTIONS = (() => {
  const primary = MOCK_BUSINESSES.find((b) => b.gstin === DEMO_GSTIN);
  if (primary) {
    return [{ gstin: primary.gstin, label: primary.tradeName }];
  }
  return Array.from(
    new Map(MOCK_BUSINESSES.map((b) => [b.gstin, b])).values(),
  ).map((b) => ({
    gstin: b.gstin,
    label: b.tradeName,
  }));
})();

/** Demo OTP - always accepts this code in mock mode. */
export const MOCK_OTP = "123456";
