import type { DemoUser, FacilityMode } from "@/types/patient";

export const CARELOOP_SESSION_KEY = "careloop_session_v1";

export interface DemoAccountRecord extends DemoUser {
  password: string;
}

/**
 * Pre-Supabase mock multi-tenant accounts simulating:
 * Supabase Auth -> StaffUser -> Facility isolation.
 * In Round 2, this module swaps to Supabase Auth + Prisma StaffUser lookup.
 */
export const DEMO_ACCOUNTS: readonly DemoAccountRecord[] = [
  {
    id: "usr_tanvir_uttara",
    fullName: "Tanvir Ahmed",
    email: "admin@uttaraclinic.bd",
    password: "careloop123",
    role: "MANAGER",
    facilityId: "fac_uttara_clinic",
    facilityName: "Uttara Care Clinic",
    facilityMode: "clinic",
    defaultAvgFeeBdt: 600,
  },
  {
    id: "usr_nusrat_metro",
    fullName: "Nusrat Jahan",
    email: "admin@metrodiagnostic.bd",
    password: "careloop123",
    role: "MANAGER",
    facilityId: "fac_metro_diagnostic",
    facilityName: "Metro Diagnostic Center",
    facilityMode: "diagnostic",
    defaultAvgFeeBdt: 1200,
  },
] as const;

function toDemoUser(account: DemoAccountRecord): DemoUser {
  return {
    id: account.id,
    fullName: account.fullName,
    email: account.email,
    role: account.role,
    facilityId: account.facilityId,
    facilityName: account.facilityName,
    facilityMode: account.facilityMode,
    defaultAvgFeeBdt: account.defaultAvgFeeBdt,
  };
}

function isValidDemoUser(value: unknown): value is DemoUser {
  if (typeof value !== "object" || value === null) return false;
  const candidate = value as Record<string, unknown>;
  return (
    typeof candidate.id === "string" &&
    typeof candidate.fullName === "string" &&
    typeof candidate.email === "string" &&
    (candidate.role === "MANAGER" || candidate.role === "STAFF") &&
    typeof candidate.facilityId === "string" &&
    typeof candidate.facilityName === "string" &&
    (candidate.facilityMode === "clinic" ||
      candidate.facilityMode === "diagnostic") &&
    typeof candidate.defaultAvgFeeBdt === "number"
  );
}

/**
 * Authenticates manual demo credentials using a case-insensitive trimmed email check.
 */
export function authenticateDemoCredentials(
  email: string,
  password: string
): DemoUser | null {
  const normalizedEmail = email.trim().toLowerCase();
  if (!normalizedEmail || !password) return null;

  const matched = DEMO_ACCOUNTS.find(
    (account) =>
      account.email.toLowerCase() === normalizedEmail &&
      account.password === password
  );

  return matched ? toDemoUser(matched) : null;
}

/**
 * Returns the demo user profile corresponding to a facility workspace mode.
 */
export function getDemoUserByMode(mode: FacilityMode): DemoUser {
  const matched =
    DEMO_ACCOUNTS.find((account) => account.facilityMode === mode) ??
    DEMO_ACCOUNTS[0];
  return toDemoUser(matched);
}

/**
 * SSR-safe session loader backed by localStorage ("careloop_session_v1").
 */
export function loadSessionUser(): DemoUser | null {
  if (typeof window === "undefined") return null;

  try {
    const raw = window.localStorage.getItem(CARELOOP_SESSION_KEY);
    if (!raw) return null;

    const parsed: unknown = JSON.parse(raw);
    return isValidDemoUser(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

/**
 * SSR-safe session saver backed by localStorage ("careloop_session_v1").
 */
export function saveSessionUser(user: DemoUser): void {
  if (typeof window === "undefined") return;

  try {
    window.localStorage.setItem(CARELOOP_SESSION_KEY, JSON.stringify(user));
  } catch {
    // Ignore private-browsing / storage quota errors so demo remains interactive
  }
}

/**
 * SSR-safe session cleaner removing "careloop_session_v1" from localStorage.
 */
export function clearSessionUser(): void {
  if (typeof window === "undefined") return;

  try {
    window.localStorage.removeItem(CARELOOP_SESSION_KEY);
  } catch {
    // Ignore storage access errors
  }
}
