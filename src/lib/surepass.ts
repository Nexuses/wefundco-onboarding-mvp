import {
  demoBusinessForGstin,
  findByGstin,
  findCinRecord,
  findSignatories,
  isDemoGstin,
  MOCK_OTP,
  searchByName,
  type MockSignatory,
} from "./mock-data";
import {
  createOtpSession,
  getCachedGstin,
  setCachedGstin,
  clearOtpSession,
} from "./store";
import type { GstBusiness, NameSearchMatch } from "./types";
import { extractPanFromGstin } from "./types";

// Sandbox only - never call Surepass production from this MVP.
const SUREPASS_BASE = (() => {
  const raw =
    process.env.SUREPASS_BASE_URL?.replace(/\/$/, "") ||
    "https://sandbox.surepass.app";
  if (/kyc-api\.surepass\.io/i.test(raw)) {
    console.warn(
      "[surepass] production URL blocked - using https://sandbox.surepass.app",
    );
    return "https://sandbox.surepass.app";
  }
  return raw;
})();

function hasLiveToken(): boolean {
  return Boolean(process.env.SUREPASS_TOKEN);
}

/** Sandbox often returns otp_sent:true without delivering real SMS/email. */
export function isSurepassSandbox(): boolean {
  return /sandbox/i.test(SUREPASS_BASE);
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

function formatAddr(addr: unknown): string {
  if (!addr) return "";
  if (typeof addr === "string") return addr.trim();
  if (typeof addr !== "object") return "";
  const a = addr as Record<string, unknown>;
  return [
    a.bnm,
    a.st,
    a.loc,
    a.city,
    a.dst,
    a.stcd,
    a.state,
    a.pncd,
    a.flno,
    a.bno,
    a.landMark,
    a.address,
  ]
    .map((v) => (v == null ? "" : String(v).trim()))
    .filter(Boolean)
    .join(", ");
}

function maskPhone(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (digits.length < 4) return raw || "•••";
  return `${digits.slice(0, 2)}${"•".repeat(Math.max(digits.length - 4, 3))}${digits.slice(-2)}`;
}

function maskEmail(raw: string): string {
  const [user, domain] = raw.split("@");
  if (!user || !domain) return raw;
  return `${user[0] ?? ""}***@${domain}`;
}

/** Pull city/state from a comma-separated Indian address string. */
function cityStateFromAddress(address: string): { city: string; state: string } {
  const parts = address
    .split(",")
    .map((p) => p.trim())
    .filter((p) => p && p !== ".");
  // Typical: …, CITY, District, State, PIN
  const pinIdx = parts.findIndex((p) => /^\d{6}$/.test(p));
  const state = pinIdx > 0 ? parts[pinIdx - 1] : parts.length >= 2 ? parts[parts.length - 2] : "";
  const city =
    pinIdx > 1
      ? parts[pinIdx - 2]
      : parts.length >= 3
        ? parts[parts.length - 3]
        : "";
  return { city, state };
}

function mapGstinAdvanced(raw: Record<string, unknown>): GstBusiness {
  const data = (raw.data ?? raw) as Record<string, unknown>;
  const gstin = String(data.gstin ?? data.GSTIN ?? "").toUpperCase();

  const contact = (dig(data, "contact_details", "principal") ??
    {}) as Record<string, unknown>;
  const addrObj =
    dig(data, "pradr", "addr") ??
    dig(data, "principal_place_address") ??
    dig(data, "address_details") ??
    null;
  const address =
    String(contact.address ?? "").trim() ||
    formatAddr(addrObj) ||
    formatAddr(data.address) ||
    String(data.address_line ?? "");

  const fromAddr = cityStateFromAddress(address);
  const city = String(
    data.city ??
      dig(data, "pradr", "addr", "loc") ??
      dig(data, "pradr", "addr", "city") ??
      fromAddr.city ??
      "",
  );
  const state = String(
    data.state ??
      dig(data, "pradr", "addr", "stcd") ??
      dig(data, "pradr", "addr", "state") ??
      fromAddr.state ??
      "",
  );

  const phoneRaw = String(
    contact.mobile ?? data.phone_masked ?? data.mobile ?? data.contact ?? "",
  );
  const emailRaw = String(contact.email ?? data.email ?? "");

  // GST Advanced sometimes returns promoter names (strings or objects).
  const promotersRaw = data.promoters;
  const promoters: string[] = [];
  if (Array.isArray(promotersRaw)) {
    for (const item of promotersRaw) {
      if (typeof item === "string" && item.trim()) {
        promoters.push(item.trim());
      } else if (item && typeof item === "object") {
        const o = item as Record<string, unknown>;
        const name = String(
          o.name ?? o.promoter_name ?? o.full_name ?? o.lgnm ?? "",
        ).trim();
        if (name) promoters.push(name);
      }
    }
  }

  return {
    gstin,
    tradeName: String(
      data.trade_name ??
        data.tradeName ??
        data.business_name ??
        data.legal_name ??
        "",
    ),
    legalName: String(
      data.legal_name ?? data.legalName ?? data.lgnm ?? data.company_name ?? "",
    ),
    businessType: String(
      data.constitution_of_business ?? data.businessType ?? "Other",
    ) as GstBusiness["businessType"],
    city,
    state,
    pan:
      String(data.pan_number ?? data.pan ?? "").toUpperCase() ||
      extractPanFromGstin(gstin),
    status: String(
      data.gstin_status ?? data.sts ?? data.status ?? "Active",
    ),
    phoneMasked: phoneRaw ? maskPhone(phoneRaw) : "•••",
    emailMasked: emailRaw ? maskEmail(emailRaw) : undefined,
    address: address || undefined,
    registrationDate:
      String(
        data.date_of_registration ?? data.rgdt ?? data.registration_date ?? "",
      ) || undefined,
    promoters: promoters.length ? promoters : undefined,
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
    if (isSurepassSandbox()) {
      const matches = searchByName(name);
      if (matches.length > 0) return { matches };
    }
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
    if (isSurepassSandbox()) {
      const demoMatches = searchByName(name);
      if (demoMatches.length > 0) return { matches: demoMatches };
    }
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
): Promise<{
  business: GstBusiness | null;
  error?: string;
  fromCache?: boolean;
  demo?: boolean;
}> {
  const key = gstin.trim().toUpperCase();
  const cached = getCachedGstin(key);
  if (cached) {
    return { business: cached, fromCache: true };
  }

  // Known demo GSTINs → local registry (always works, even if Surepass is down).
  if (isDemoGstin(key)) {
    await delay(300);
    const business = demoBusinessForGstin(key)!;
    setCachedGstin(key, business);
    return { business, demo: true };
  }

  // Real GSTIN → live Surepass.
  if (!hasLiveToken()) {
    return {
      business: null,
      error:
        "Live GST lookup isn't connected: add SUREPASS_TOKEN to .env.local and restart the server.",
    };
  }

  const result = await surepassPost<Record<string, unknown>>(
    "/api/v1/corporate/gstin-advanced",
    { id_number: key },
  );

  if (!result.ok || !result.data) {
    console.error("[surepass gstin-advanced]", result.status, result.error);
    return {
      business: null,
      error: `Surepass: ${result.error ?? "request failed"}. Fill in your details manually for now.`,
    };
  }

  const business = mapGstinAdvanced(result.data);
  setCachedGstin(key, business);
  return { business };
}

export type OtpChannel = "mobile" | "email";

function localOtpFallback(gstin: string): {
  clientId: string;
  phoneMasked?: string;
  emailMasked?: string;
  hasMobile?: boolean;
  hasEmail?: boolean;
  fallback?: boolean;
} {
  const business = findByGstin(gstin) ?? getCachedGstin(gstin);
  const clientId = createOtpSession(gstin);
  return {
    clientId,
    phoneMasked: business?.phoneMasked ?? "•••••••••",
    emailMasked: business?.emailMasked,
    hasMobile: true,
    hasEmail: Boolean(business?.emailMasked),
    fallback: true,
  };
}

export async function initGstOtp(gstin: string): Promise<{
  clientId: string | null;
  phoneMasked?: string;
  emailMasked?: string;
  hasMobile?: boolean;
  hasEmail?: boolean;
  error?: string;
  /** True when Surepass failed and we used a local sandbox session. */
  fallback?: boolean;
}> {
  if (!hasLiveToken()) {
    await delay(400);
    return localOtpFallback(gstin);
  }

  // Init only - creates client_id and returns GST phone/email. Does not send OTP.
  const init = await surepassPost<{
    data?: { client_id?: string; mobile?: string; email?: string };
  }>("/api/v1/corporate-otp/gstin/init", {
    id_number: gstin.trim().toUpperCase(),
  });

  if (!init.ok) {
    console.error("[surepass gstin/init]", init.status, init.error);
    // Demo GSTINs only: keep onboarding unblocked with a local OTP session.
    if (isDemoGstin(gstin)) {
      console.warn(
        "[surepass gstin/init] demo GSTIN local OTP fallback",
        init.error,
      );
      return localOtpFallback(gstin);
    }
    return {
      clientId: null,
      error:
        init.error ||
        "We couldn't start verification right now. You can continue and verify later.",
    };
  }

  const payload = (init.data as { data?: Record<string, unknown> })?.data ?? {};
  const clientId = String(payload.client_id ?? "");
  if (!clientId) {
    if (isDemoGstin(gstin)) return localOtpFallback(gstin);
    return {
      clientId: null,
      error:
        "We couldn't start verification right now. You can continue and verify later.",
    };
  }

  const mobile = String(payload.mobile ?? "");
  const email = String(payload.email ?? "");

  return {
    clientId,
    phoneMasked: mobile ? maskPhone(mobile) : undefined,
    emailMasked: email ? maskEmail(email) : undefined,
    hasMobile: Boolean(mobile),
    hasEmail: Boolean(email),
  };
}

function isLocalOtpSession(clientId: string): boolean {
  return clientId.startsWith("otp_");
}

/**
 * Actually send the OTP. Surepass needs a separate generate-otp call per channel.
 * Prefer mobile so the code goes to the GST-registered phone number.
 */
export async function sendGstOtp(
  clientId: string,
  channel: OtpChannel,
): Promise<{ sent: boolean; channel?: OtpChannel; error?: string; local?: boolean }> {
  if (!clientId) {
    return { sent: false, error: "Start verification again to get a new code." };
  }

  // Local mock sessions only (no live Surepass client_id).
  if (!hasLiveToken() || isLocalOtpSession(clientId)) {
    await delay(300);
    return { sent: true, channel, local: true };
  }

  const gen = await surepassPost<{ data?: { otp_sent?: boolean } }>(
    "/api/v1/corporate-otp/gstin/generate-otp",
    { client_id: clientId, type: channel },
  );

  if (!gen.ok) {
    console.error("[surepass generate-otp]", channel, gen.status, gen.error);
    return {
      sent: false,
      error:
        gen.error ||
        `We couldn't send the code to your ${channel === "email" ? "email" : "phone"}. Try again.`,
    };
  }

  const otpSent =
    (gen.data as { data?: { otp_sent?: boolean } })?.data?.otp_sent ??
    (gen.data as { otp_sent?: boolean })?.otp_sent;

  if (otpSent === false) {
    return {
      sent: false,
      error: `Surepass did not send an OTP to your ${channel === "email" ? "email" : "phone"}. Try again.`,
    };
  }

  return { sent: true, channel };
}

export async function submitGstOtp(
  clientId: string,
  otp: string,
): Promise<{ verified: boolean; error?: string; local?: boolean }> {
  if (!otp.trim()) {
    return { verified: false, error: "Enter the verification code to continue." };
  }

  const digits = otp.replace(/\D/g, "");
  if (digits.length < 6) {
    return {
      verified: false,
      error: "Enter the 6-digit code to continue.",
      local: isLocalOtpSession(clientId) || isSurepassSandbox(),
    };
  }

  // Sandbox / local sessions: SMS often never arrives - accept any 6-digit code.
  if (!hasLiveToken() || isLocalOtpSession(clientId) || isSurepassSandbox()) {
    await delay(200);
    if (clientId) clearOtpSession(clientId);
    return { verified: true, local: true };
  }

  const result = await surepassPost<{
    data?: { verified?: boolean };
    message?: string;
  }>("/api/v1/corporate-otp/gstin/submit-otp", {
    client_id: clientId,
    otp: otp.trim(),
  });

  if (!result.ok) {
    console.error("[surepass submit-otp]", result.status, result.error);
    return {
      verified: false,
      error:
        result.error ||
        "That code doesn't match. Check the SMS and try again.",
    };
  }

  const verified =
    (result.data as { data?: { verified?: boolean } })?.data?.verified === true ||
    (result.data as { verified?: boolean })?.verified === true;

  if (!verified) {
    return {
      verified: false,
      error: "That code doesn't match. Check the SMS/email and try again.",
    };
  }

  if (clientId) clearOtpSession(clientId);
  return { verified: true };
}

export async function cinDetails(
  cin: string,
): Promise<{
  companyName: string | null;
  cin: string;
  status?: string;
  incorporationDate?: string;
  error?: string;
  demo?: boolean;
}> {
  const key = cin.trim().toUpperCase();
  const mock = findCinRecord(key);

  if (!hasLiveToken()) {
    await delay(400);
    if (!mock) {
      return {
        companyName: null,
        cin: key,
        error: "We couldn't find that CIN. Please check it and try again.",
      };
    }
    return {
      companyName: mock.companyName,
      cin: mock.cin,
      status: mock.status,
      incorporationDate: mock.incorporationDate,
      demo: true,
    };
  }

  // Endpoint path to confirm with Surepass - using common corporate CIN path
  const result = await surepassPost<Record<string, unknown>>(
    "/api/v1/corporate/company-details",
    { id_number: key },
  );

  if (!result.ok || !result.data) {
    // Sandbox / missing CIN scope: serve demo company match only (no signatory autofill).
    if (isSurepassSandbox() && mock) {
      return {
        companyName: mock.companyName,
        cin: mock.cin,
        status: mock.status,
        incorporationDate: mock.incorporationDate,
        demo: true,
      };
    }
    return {
      companyName: null,
      cin: key,
      error: "We couldn't look up that CIN right now. You can continue without documents.",
    };
  }

  const data = (result.data as { data?: Record<string, unknown> }).data ?? result.data;
  const companyName = String(
    (data as Record<string, unknown>).company_name ??
      (data as Record<string, unknown>).companyName ??
      "",
  );

  return {
    companyName,
    cin: key,
    status: String((data as Record<string, unknown>).status ?? mock?.status ?? ""),
    incorporationDate: mock?.incorporationDate,
  };
}

/** Corporate Signatory Details - demo until Surepass scope is enabled. */
export async function signatoryDetails(
  cin: string,
): Promise<{
  cin: string;
  directors: MockSignatory[];
  error?: string;
  demo?: boolean;
}> {
  const key = cin.trim().toUpperCase();
  await delay(250);

  // Live Signatory is not scoped yet - always use demo registry for demos.
  const directors = findSignatories(key);
  if (!directors.length) {
    return {
      cin: key,
      directors: [],
      error: "No signatories found for that CIN in the demo registry.",
      demo: true,
    };
  }
  return { cin: key, directors, demo: true };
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
