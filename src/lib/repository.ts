import type { CareLoopStateSnapshot, PatientRecord } from "@/types/patient";

export const CARELOOP_STORAGE_KEY = "careloop_state_v1";

/**
 * For round 1 only  Backed by LocalStorageRepository.
 * For Round 2 (Production) Swap cleanly with PrismaRepository backed by Prisma 7 + Supabase PostgreSQL
 *   (multi-tenant Facility / Patient / FollowUp / SmsLog / CallLog models with RLS).
 */
export interface CareLoopRepository {
  readonly storageKey: string;
  loadSnapshot(): CareLoopStateSnapshot | null;
  saveSnapshot(snapshot: CareLoopStateSnapshot): void;
  loadPatients(): PatientRecord[] | null;
  savePatients(patients: PatientRecord[], hasImportedNotebook?: boolean): void;
  clear(): void;
}

function isValidPatientRecord(item: unknown): item is PatientRecord {
  if (typeof item !== "object" || item === null) return false;
  const candidate = item as Record<string, unknown>;
  return (
    typeof candidate.id === "string" &&
    typeof candidate.name === "string" &&
    typeof candidate.phone === "string" &&
    (candidate.facilityMode === "clinic" ||
      candidate.facilityMode === "diagnostic") &&
    typeof candidate.careTrack === "string" &&
    typeof candidate.nextFollowUpDate === "string" &&
    typeof candidate.dropoutScore === "number" &&
    Array.isArray(candidate.riskReasons)
  );
}

function isValidSnapshot(value: unknown): value is CareLoopStateSnapshot {
  if (typeof value !== "object" || value === null) return false;
  const candidate = value as Record<string, unknown>;
  return (
    candidate.version === 1 &&
    Array.isArray(candidate.patients) &&
    candidate.patients.every(isValidPatientRecord) &&
    typeof candidate.hasImportedNotebook === "boolean" &&
    typeof candidate.updatedAt === "string"
  );
}

export class LocalStorageRepository implements CareLoopRepository {
  public readonly storageKey: string;

  constructor(storageKey: string = CARELOOP_STORAGE_KEY) {
    this.storageKey = storageKey;
  }

  private getStorage(): Storage | null {
    if (typeof window === "undefined") return null;
    try {
      return window.localStorage;
    } catch {
      return null;
    }
  }

  public loadSnapshot(): CareLoopStateSnapshot | null {
    const storage = this.getStorage();
    if (!storage) return null;

    try {
      const raw = storage.getItem(this.storageKey);
      if (!raw) return null;

      const parsed: unknown = JSON.parse(raw);
      if (isValidSnapshot(parsed)) {
        return parsed;
      }

      // Support raw PatientRecord[] fallback if an older/manual payload was stored
      if (Array.isArray(parsed) && parsed.every(isValidPatientRecord)) {
        return {
          version: 1,
          patients: parsed,
          hasImportedNotebook: parsed.some((p) => p.id.startsWith("nb-")),
          updatedAt: new Date().toISOString(),
        };
      }

      return null;
    } catch {
      return null;
    }
  }

  public saveSnapshot(snapshot: CareLoopStateSnapshot): void {
    const storage = this.getStorage();
    if (!storage) return;

    try {
      storage.setItem(this.storageKey, JSON.stringify(snapshot));
    } catch {
      // Ignore quota / private-browsing storage errors so UI stays responsive
    }
  }

  public loadPatients(): PatientRecord[] | null {
    const snapshot = this.loadSnapshot();
    return snapshot ? snapshot.patients : null;
  }

  public savePatients(
    patients: PatientRecord[],
    hasImportedNotebook?: boolean
  ): void {
    const existing = this.loadSnapshot();
    const snapshot: CareLoopStateSnapshot = {
      version: 1,
      patients,
      hasImportedNotebook:
        hasImportedNotebook ??
        existing?.hasImportedNotebook ??
        patients.some((p) => p.id.startsWith("nb-")),
      updatedAt: new Date().toISOString(),
    };
    this.saveSnapshot(snapshot);
  }

  public clear(): void {
    const storage = this.getStorage();
    if (!storage) return;

    try {
      storage.removeItem(this.storageKey);
    } catch {
      // Ignore storage access errors
    }
  }
}

export const careLoopRepository = new LocalStorageRepository();
