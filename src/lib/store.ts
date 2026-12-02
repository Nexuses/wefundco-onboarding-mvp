import type {
  CacheEntry,
  ConsentRecord,
  GstBusiness,
  RegisteredUser,
} from "./types";
import { MOCK_REGISTERED_USERS } from "./mock-data";

const CACHE_TTL_MS = 30 * 24 * 60 * 60 * 1000; // 30 days

type GlobalStore = {
  gstinCache: Map<string, CacheEntry<GstBusiness>>;
  nameCache: Map<string, CacheEntry<unknown>>;
  registeredUsers: RegisteredUser[];
  consents: ConsentRecord[];
  otpSessions: Map<string, { gstin: string; createdAt: number; attempts: number }>;
};

const globalForStore = globalThis as unknown as { __wefundcoStore?: GlobalStore };

function getStore(): GlobalStore {
  if (!globalForStore.__wefundcoStore) {
    globalForStore.__wefundcoStore = {
      gstinCache: new Map(),
      nameCache: new Map(),
      registeredUsers: [...MOCK_REGISTERED_USERS],
      consents: [],
      otpSessions: new Map(),
    };
  }
  return globalForStore.__wefundcoStore;
}

/** Bump when GstBusiness mapping changes so stale entries are ignored. */
const GSTIN_CACHE_VERSION = "v2";

function gstinCacheKey(gstin: string): string {
  return `${GSTIN_CACHE_VERSION}:${gstin.trim().toUpperCase()}`;
}

export function getCachedGstin(gstin: string): GstBusiness | null {
  const key = gstinCacheKey(gstin);
  const entry = getStore().gstinCache.get(key);
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) {
    getStore().gstinCache.delete(key);
    return null;
  }
  return entry.data;
}

export function setCachedGstin(gstin: string, data: GstBusiness): void {
  const key = gstinCacheKey(gstin);
  const now = Date.now();
  getStore().gstinCache.set(key, {
    data,
    cachedAt: now,
    expiresAt: now + CACHE_TTL_MS,
  });
}

export function findDuplicate(gstin: string, pan: string): RegisteredUser | null {
  const g = gstin.trim().toUpperCase();
  const p = pan.trim().toUpperCase();
  return (
    getStore().registeredUsers.find(
      (u) => u.gstin.toUpperCase() === g || (p && u.pan.toUpperCase() === p),
    ) ?? null
  );
}

export function registerUser(user: RegisteredUser): void {
  getStore().registeredUsers.push(user);
}

export function recordConsent(query: string): ConsentRecord {
  const record: ConsentRecord = {
    id: `consent_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    query,
    consentedAt: new Date().toISOString(),
  };
  getStore().consents.push(record);
  return record;
}

export function createOtpSession(gstin: string): string {
  const clientId = `otp_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
  getStore().otpSessions.set(clientId, {
    gstin: gstin.trim().toUpperCase(),
    createdAt: Date.now(),
    attempts: 0,
  });
  return clientId;
}

export function getOtpSession(clientId: string) {
  return getStore().otpSessions.get(clientId) ?? null;
}

export function incrementOtpAttempts(clientId: string): number {
  const session = getStore().otpSessions.get(clientId);
  if (!session) return 0;
  session.attempts += 1;
  return session.attempts;
}

export function clearOtpSession(clientId: string): void {
  getStore().otpSessions.delete(clientId);
}
