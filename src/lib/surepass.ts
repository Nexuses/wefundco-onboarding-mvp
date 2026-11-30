import {
  findByGstin,
  MOCK_CIN_MAP,
  MOCK_OTP,
  searchByName,
} from "./mock-data";
import {
  createOtpSession,
  getCachedGstin,
  getOtpSession,
  incrementOtpAttempts,
  setCachedGstin,
  clearOtpSession,
} from "./store";
import type { GstBusiness, NameSearchMatch } from "./types";
import { extractPanFromGstin } from "./types";

const SUREPASS_BASE = "https://kyc-api.surepass.app";

function hasLiveToken(): boolean {
  return Boolean(process.env.SUREPASS_TOKEN);
}

async function surepassPost<T>(
  path: string,
  body: Record<string, unknown>,
): Promise<{ ok: boolean; data?: T; error?: string; status: number }> {
  const token = process.env.SUREPASS_TOKEN;
  if (!token) {
    return { ok: false, error: "SUREPASS_TOKEN not configured", status: 503 };
  }

  try {
    const res = await fetch(`${SUREPASS_BASE}${path}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(body),
    });

    const json = await res.json().catch(() => ({}));
    if (!res.ok) {
      return {
        ok: false,
        error:
          (json as { message?: string }).message ||
          `Surepass error (${res.status})`,
        status: res.status,
      };
    }
    return { ok: true, data: json as T, status: res.status };
  } catch {
    return {
      ok: false,
      error: "We couldn't reach Surepass right now.",
      status: 503,
    };
  }
}

function dig(obj: unknown, ...keys: string[]): unknown {
  let cur: unknown = obj;
  for (const key of keys) {
    if (!cur || typeof cur !== "object") return undefined;
    cur = (cur as Record<string, unknown>)[key];
  }
  return cur;
}

function mapGstinAdvanced(raw: Record<string, unknown>): GstBusiness {
  const data = (raw.data ?? raw) as Record<string, unknown>;
  const gstin = String(data.gstin ?? data.GSTIN ?? "");
  return {
    gstin,
    tradeName: String(data.trade_name ?? data.tradeName ?? data.business_name ?? ""),
    legalName: String(
      data.legal_name ?? data.legalName ?? data.lgnm ?? data.company_name ?? "",
    ),
    businessType: (String(
      data.constitution_of_business ?? data.businessType ?? "Other",
    ) as GstBusiness["businessType"]),
    city: String(data.city ?? dig(data, "pradr", "addr", "loc") ?? ""),
    state: String(data.state ?? dig(data, "pradr", "addr", "stcd") ?? ""),
    pan: extractPanFromGstin(gstin),
    status: String(data.sts ?? data.status ?? "Active"),
    phoneMasked: String(data.phone_masked ?? data.mobile ?? "•••"),
    emailMasked: data.email ? String(data.email) : undefined,
    address: String(data.address ?? dig(data, "pradr", "addr", "bnm") ?? ""),
    registrationDate: data.rgdt ? String(data.rgdt) : undefined,
  };
}

export async function nameToGstin(
  name: string,
): Promise<{ matches: NameSearchMatch[]; error?: string; fromCache?: boolean }> {
  if (!hasLiveToken()) {
    // Simulate network latency
    await delay(400);
    const matches = searchByName(name);
    if (matches.length === 0) {
      return {
        matches: [],
        error:
          "We couldn't find that business. Try your GSTIN, or fill in your details.",
      };
    }
    return { matches };
  }

  const result = await surepassPost<{ data?: unknown }>("/api/v1/corporate/name-to-gstin", {
    name,
  });

  if (!result.ok) {
    return {
      matches: [],
      error:
        "We couldn't fetch your details right now. Please fill them in, it takes a minute.",
    };
  }

  const raw = result.data as { data?: Array<Record<string, unknown>> };
  const list = raw?.data ?? [];
  const matches: NameSearchMatch[] = list.map((item) => ({
    gstin: String(item.gstin ?? ""),
    tradeName: String(item.trade_name ?? item.tradeName ?? item.legal_name ?? ""),
    legalName: String(item.legal_name ?? item.legalName ?? ""),
    state: String(item.state ?? ""),
    city: String(item.city ?? ""),
    businessType: (String(item.business_type ?? "Other") as NameSearchMatch["businessType"]),
  }));

  if (matches.length === 0) {
    return {
      matches: [],
      error:
        "We couldn't find that business. Try your GSTIN, or fill in your details.",
    };
  }
  return { matches };
}

export async function gstinAdvanced(
  gstin: string,
): Promise<{ business: GstBusiness | null; error?: string; fromCache?: boolean }> {
  const cached = getCachedGstin(gstin);
  if (cached) {
    return { business: cached, fromCache: true };
  }

  if (!hasLiveToken()) {
    await delay(500);
    const business = findByGstin(gstin);
    if (!business) {
      return {
        business: null,
        error:
          "We couldn't find that GSTIN. Check the number, or fill in your details.",
      };
    }
    setCachedGstin(gstin, business);
    return { business };
  }

  const result = await surepassPost<Record<string, unknown>>(
    "/api/v1/corporate/gstin-advanced",
    { id_number: gstin.trim().toUpperCase() },
  );

  if (!result.ok || !result.data) {
    return {
      business: null,
      error:
        "We couldn't fetch your details right now. Please fill them in, it takes a minute.",
    };
  }

  const business = mapGstinAdvanced(result.data);
  setCachedGstin(gstin, business);
  return { business };
}

export async function initGstOtp(
  gstin: string,
): Promise<{ clientId: string | null; phoneMasked?: string; error?: string }> {
  if (!hasLiveToken()) {
    await delay(400);
    const business = findByGstin(gstin) ?? getCachedGstin(gstin);
    const clientId = createOtpSession(gstin);
    return {
      clientId,
      phoneMasked: business?.phoneMasked ?? "•••••••••",
    };
  }

  const result = await surepassPost<{ data?: { client_id?: string } }>(
    "/api/v1/corporate-otp/gstin/init",
    { id_number: gstin.trim().toUpperCase() },
  );

  if (!result.ok) {
    return {
      clientId: null,
      error:
        "We couldn't send the verification code right now. You can continue and verify later.",
    };
  }

  const clientId =
    (result.data as { data?: { client_id?: string } })?.data?.client_id ??
    createOtpSession(gstin);

  const business = getCachedGstin(gstin) ?? findByGstin(gstin);
  return { clientId, phoneMasked: business?.phoneMasked };
}

export async function submitGstOtp(
  clientId: string,
  otp: string,
): Promise<{ verified: boolean; error?: string }> {
  if (!hasLiveToken()) {
    await delay(400);
    const session = getOtpSession(clientId);
    if (!session) {
      return { verified: false, error: "This verification session expired. Please try again." };
    }
    const attempts = incrementOtpAttempts(clientId);
    if (otp.trim() === MOCK_OTP) {
      clearOtpSession(clientId);
      return { verified: true };
    }
    if (attempts >= 3) {
      return {
        verified: false,
        error:
          "Too many incorrect attempts. You can continue unverified and try again from your dashboard.",
      };
    }
    return {
      verified: false,
      error: "That code doesn't match. Check the SMS and try again.",
    };
  }

  const result = await surepassPost<{ data?: { status?: string } }>(
    "/api/v1/corporate-otp/gstin/submit-otp",
    { client_id: clientId, otp: otp.trim() },
  );

  if (!result.ok) {
    return {
      verified: false,
      error: "That code doesn't match. Check the SMS and try again.",
    };
  }
  return { verified: true };
}

export async function cinDetails(
  cin: string,
): Promise<{
  companyName: string | null;
  cin: string;
  error?: string;
}> {
  const key = cin.trim().toUpperCase();

  if (!hasLiveToken()) {
    await delay(400);
    const match = MOCK_CIN_MAP[key] ?? MOCK_CIN_MAP[cin.trim()];
    if (!match) {
      return {
        companyName: null,
        cin: key,
        error: "We couldn't find that CIN. Please check it and try again.",
      };
    }
    return { companyName: match.companyName, cin: match.cin };
  }

  // Endpoint path to confirm with Surepass — using common corporate CIN path
  const result = await surepassPost<Record<string, unknown>>(
    "/api/v1/corporate/company-details",
    { id_number: key },
  );

  if (!result.ok || !result.data) {
    return {
      companyName: null,
      cin: key,
      error: "We couldn't look up that CIN right now. You can continue without documents.",
    };
  }

  const data = (result.data as { data?: Record<string, unknown> }).data ?? result.data;
  return {
    companyName: String(
      (data as Record<string, unknown>).company_name ??
        (data as Record<string, unknown>).companyName ??
        "",
    ),
    cin: key,
  };
}

export function namesMatch(a: string, b: string): boolean {
  const norm = (s: string) =>
    s
      .toUpperCase()
      .replace(/\b(PRIVATE|LIMITED|LTD|PVT|LLP|LLC)\b/g, "")
      .replace(/[^A-Z0-9]/g, "")
      .trim();
  const na = norm(a);
  const nb = norm(b);
  if (!na || !nb) return false;
  return na === nb || na.includes(nb) || nb.includes(na);
}

function delay(ms: number) {
  return new Promise((r) => setTimeout(r, ms));
}

export { MOCK_OTP };
