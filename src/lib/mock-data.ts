import type { GstBusiness, NameSearchMatch, RegisteredUser } from "./types";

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

export const MOCK_CIN_MAP: Record<
  string,
  { companyName: string; cin: string; status: string }
> = {
  U72900KA2019PTC123456: {
    companyName: "NIMBUS TECH SOLUTIONS PRIVATE LIMITED",
    cin: "U72900KA2019PTC123456",
    status: "Active",
  },
  "AAG-1234": {
    companyName: "GREENLEAF ORGANICS LLP",
    cin: "AAG-1234",
    status: "Active",
  },
  U18101TN2017PTC654321: {
    companyName: "COASTAL APPAREL PRIVATE LIMITED",
    cin: "U18101TN2017PTC654321",
    status: "Active",
  },
  U72200GJ2022PTC111222: {
    companyName: "PIXELCRAFT STUDIO PRIVATE LIMITED",
    cin: "U72200GJ2022PTC111222",
    status: "Active",
  },
  // Wrong company — used to demo CIN mismatch
  U74999MH2010PTC999888: {
    companyName: "SOME OTHER COMPANY PRIVATE LIMITED",
    cin: "U74999MH2010PTC999888",
    status: "Active",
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

/** Demo OTP — always accepts this code in mock mode. */
export const MOCK_OTP = "123456";
