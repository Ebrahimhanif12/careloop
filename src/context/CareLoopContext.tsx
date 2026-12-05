"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import {
  getInitialSeedPatients,
  getNotebookImportBatch,
  MONTHLY_RETURN_BASELINE,
} from "@/data/seedPatients";
import {
  authenticateDemoCredentials,
  CARELOOP_SESSION_KEY,
  clearSessionUser,
  getDemoUserByMode,
  loadSessionUser,
  saveSessionUser,
} from "@/lib/demoAuth";
import { careLoopRepository } from "@/lib/repository";
import {
  addDaysToIsoDate,
  calculateDaysOverdue,
  getTodayIsoDate,
  hydratePatientRisk,
} from "@/lib/riskEngine";
import type {
  CallOutcome,
  CareLoopStateSnapshot,
  DemoUser,
  FacilityMode,
  MonthlyReturnDatum,
  NewPatientInput,
  PatientRecord,
  SmsTone,
  WorkspaceView,
} from "@/types/patient";

const DEFAULT_CLINIC_FEE_BDT = 600;
const DEFAULT_MONTHLY_PLAN_BDT = 2500;
const TOAST_AUTO_DISMISS_MS = 4000;
const SMS_METRICS_STORAGE_KEY = "careloop_sms_metrics_v1";

export interface BulkSmsTarget {
  patientId: string;
  tone: SmsTone;
}

interface FacilitySmsMetrics {
  credits: Record<FacilityMode, number>;
  staffCallsSaved: Record<FacilityMode, number>;
}

function createInitialSmsMetrics(): FacilitySmsMetrics {
  return {
    credits: {
      clinic: 142,
      diagnostic: 142,
    },
    staffCallsSaved: {
      clinic: 40,
      diagnostic: 26,
    },
  };
}

// External SMS credits & calls-saved store backed by localStorage (SSR & React 19 safe)

const smsMetricsListeners = new Set<() => void>();
let cachedServerSmsMetrics: FacilitySmsMetrics | null = null;
let cachedClientSmsMetrics: FacilitySmsMetrics | null = null;

function isValidSmsMetrics(value: unknown): value is FacilitySmsMetrics {
  if (!value || typeof value !== "object") return false;
  const candidate = value as Partial<FacilitySmsMetrics>;
  return (
    typeof candidate.credits?.clinic === "number" &&
    typeof candidate.credits?.diagnostic === "number" &&
    typeof candidate.staffCallsSaved?.clinic === "number" &&
    typeof candidate.staffCallsSaved?.diagnostic === "number"
  );
}

function getServerSmsMetricsSnapshot(): FacilitySmsMetrics {
  if (!cachedServerSmsMetrics) {
    cachedServerSmsMetrics = createInitialSmsMetrics();
  }
  return cachedServerSmsMetrics;
}

function getClientSmsMetricsSnapshot(): FacilitySmsMetrics {
  if (!cachedClientSmsMetrics) {
    if (typeof window !== "undefined") {
      try {
        const raw = window.localStorage.getItem(SMS_METRICS_STORAGE_KEY);
        if (raw) {
          const parsed: unknown = JSON.parse(raw);
          if (isValidSmsMetrics(parsed)) {
            cachedClientSmsMetrics = parsed;
            return cachedClientSmsMetrics;
          }
        }
      } catch {
        // Fallback to defaults if storage is unavailable or corrupted
      }
    }
    cachedClientSmsMetrics = createInitialSmsMetrics();
  }
  return cachedClientSmsMetrics;
}

function emitSmsMetricsChange(): void {
  smsMetricsListeners.forEach((listener) => listener());
}

function subscribeToSmsMetrics(listener: () => void): () => void {
  smsMetricsListeners.add(listener);

  const handleStorage = (event: StorageEvent) => {
    if (event.key === null || event.key === SMS_METRICS_STORAGE_KEY) {
      cachedClientSmsMetrics = null;
      listener();
    }
  };

  if (typeof window !== "undefined") {
    window.addEventListener("storage", handleStorage);
  }

  return () => {
    smsMetricsListeners.delete(listener);
    if (typeof window !== "undefined") {
      window.removeEventListener("storage", handleStorage);
    }
  };
}

function updateSmsMetrics(
  updater: (prev: FacilitySmsMetrics) => FacilitySmsMetrics
): FacilitySmsMetrics {
  const prev = getClientSmsMetricsSnapshot();
  const next = updater(prev);
  cachedClientSmsMetrics = next;
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(SMS_METRICS_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota errors in demo mode
    }
  }
  emitSmsMetricsChange();
  return next;
}

function resetSmsMetrics(): FacilitySmsMetrics {
  if (typeof window !== "undefined") {
    try {
      window.localStorage.removeItem(SMS_METRICS_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  }
  const fresh = createInitialSmsMetrics();
  cachedClientSmsMetrics = fresh;
  emitSmsMetricsChange();
  return fresh;
}

// External patient store backed by LocalStorageRepository (SSR & React 19 safe)

const storeListeners = new Set<() => void>();
let cachedServerSnapshot: CareLoopStateSnapshot | null = null;
let cachedClientSnapshot: CareLoopStateSnapshot | null = null;

function createSeedSnapshot(): CareLoopStateSnapshot {
  return {
    version: 1,
    patients: getInitialSeedPatients(),
    hasImportedNotebook: false,
    updatedAt: getTodayIsoDate(),
  };
}

function getServerSnapshot(): CareLoopStateSnapshot {
  if (!cachedServerSnapshot) {
    cachedServerSnapshot = createSeedSnapshot();
  }
  return cachedServerSnapshot;
}

function getClientSnapshot(): CareLoopStateSnapshot {
  if (!cachedClientSnapshot) {
    const persisted = careLoopRepository.loadSnapshot();
    if (persisted && persisted.patients.length > 0) {
      cachedClientSnapshot = persisted;
    } else {
      cachedClientSnapshot = createSeedSnapshot();
    }
  }
  return cachedClientSnapshot;
}

function emitStoreChange(): void {
  storeListeners.forEach((listener) => listener());
}

function subscribeToStore(listener: () => void): () => void {
  storeListeners.add(listener);

  const handleStorage = (event: StorageEvent) => {
    if (event.key === null || event.key === careLoopRepository.storageKey) {
      cachedClientSnapshot = null;
      listener();
    }
  };

  if (typeof window !== "undefined") {
    window.addEventListener("storage", handleStorage);
  }

  return () => {
    storeListeners.delete(listener);
    if (typeof window !== "undefined") {
      window.removeEventListener("storage", handleStorage);
    }
  };
}

function updateStoreSnapshot(
  updater: (prev: CareLoopStateSnapshot) => CareLoopStateSnapshot
): CareLoopStateSnapshot {
  const prev = getClientSnapshot();
  const next = updater(prev);
  cachedClientSnapshot = next;
  careLoopRepository.saveSnapshot(next);
  emitStoreChange();
  return next;
}

function resetStoreSnapshot(): CareLoopStateSnapshot {
  careLoopRepository.clear();
  const fresh = createSeedSnapshot();
  cachedClientSnapshot = fresh;
  emitStoreChange();
  return fresh;
}

// External auth session store backed by localStorage (SSR & React 19 safe)

const sessionListeners = new Set<() => void>();
let cachedSessionUser: DemoUser | null | undefined = undefined;

function getServerSessionSnapshot(): DemoUser | null {
  return null;
}

function getClientSessionSnapshot(): DemoUser | null {
  if (cachedSessionUser === undefined) {
    cachedSessionUser = loadSessionUser();
  }
  return cachedSessionUser;
}

function emitSessionChange(): void {
  sessionListeners.forEach((listener) => listener());
}

function subscribeToSession(listener: () => void): () => void {
  sessionListeners.add(listener);

  const handleStorage = (event: StorageEvent) => {
    if (event.key === null || event.key === CARELOOP_SESSION_KEY) {
      cachedSessionUser = undefined;
      listener();
    }
  };

  if (typeof window !== "undefined") {
    window.addEventListener("storage", handleStorage);
  }

  return () => {
    sessionListeners.delete(listener);
    if (typeof window !== "undefined") {
      window.removeEventListener("storage", handleStorage);
    }
  };
}

function commitSessionUser(user: DemoUser | null): void {
  cachedSessionUser = user;
  if (user) {
    saveSessionUser(user);
  } else {
    clearSessionUser();
  }
  emitSessionChange();
}

// Sorting & Formatting Helpers

function sortPatientsForPriorityQueue(
  records: PatientRecord[]
): PatientRecord[] {
  return [...records].sort((a, b) => {
    const aConfirmed = a.callOutcome === "confirmed" ? 1 : 0;
    const bConfirmed = b.callOutcome === "confirmed" ? 1 : 0;
    if (aConfirmed !== bConfirmed) {
      return aConfirmed - bConfirmed;
    }
    if (b.dropoutScore !== a.dropoutScore) {
      return b.dropoutScore - a.dropoutScore;
    }
    if (b.daysOverdue !== a.daysOverdue) {
      return b.daysOverdue - a.daysOverdue;
    }
    return a.name.localeCompare(b.name);
  });
}

function formatCurrentTimeLabel(): string {
  const now = new Date();
  const hours24 = now.getHours();
  const minutes = String(now.getMinutes()).padStart(2, "0");
  const period = hours24 >= 12 ? "PM" : "AM";
  const hours12 = hours24 % 12 || 12;
  return `Today · ${String(hours12).padStart(2, "0")}:${minutes} ${period}`;
}

function generatePatientId(facilityMode: FacilityMode): string {
  const prefix = facilityMode === "diagnostic" ? "dg" : "cl";
  const randomPart = Math.random().toString(36).slice(2, 7);
  return `${prefix}-${Date.now().toString(36)}-${randomPart}`;
}

// Context Contract

export interface CareLoopContextValue {
  // Auth / Multi-Tenant Session
  currentUser: DemoUser | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => { ok: boolean; error?: string };
  loginAsFacility: (mode: FacilityMode) => void;
  logout: () => void;

  // State
  patients: PatientRecord[];
  filteredFacilityPatients: PatientRecord[];
  facilityMode: FacilityMode;
  activeView: WorkspaceView;
  selectedPatientId: string | null;
  selectedPatient: PatientRecord | null;
  isAddDrawerOpen: boolean;
  isArchModalOpen: boolean;
  avgFeeBdt: number;
  monthlyPlanBdt: number;
  smsCredits: number;
  staffCallsSaved: number;
  hasImportedNotebook: boolean;
  toastMessage: string | null;
  monthlyTrendData: MonthlyReturnDatum[];

  // Setters & Actions
  setFacilityMode: (mode: FacilityMode) => void;
  setActiveView: (view: WorkspaceView) => void;
  setSelectedPatientId: (id: string | null) => void;
  setIsAddDrawerOpen: (open: boolean) => void;
  setIsArchModalOpen: (open: boolean) => void;
  setAvgFeeBdt: (fee: number) => void;
  setMonthlyPlanBdt: (plan: number) => void;
  showToast: (message: string) => void;
  dismissToast: () => void;
  addPatient: (input: NewPatientInput) => PatientRecord;
  importNotebookBatch: () => PatientRecord[];
  sendSmsReminder: (patientId: string) => void;
  sendBulkSms: (targets: BulkSmsTarget[]) => boolean;
  buySmsPack: (credits: number, priceBdt: number, packName: string) => void;
  updateSmsTone: (patientId: string, tone: SmsTone) => void;
  logCallOutcome: (
    patientId: string,
    outcome: Exclude<CallOutcome, "pending">,
    staffNote?: string
  ) => void;
  reschedulePatient: (
    patientId: string,
    addDays: number,
    staffNote?: string
  ) => void;
  resetDemo: () => void;
}

const CareLoopContext = createContext<CareLoopContextValue | null>(null);

export function CareLoopProvider({ children }: { children: ReactNode }) {
  const snapshot = useSyncExternalStore(
    subscribeToStore,
    getClientSnapshot,
    getServerSnapshot
  );

  const currentUser = useSyncExternalStore(
    subscribeToSession,
    getClientSessionSnapshot,
    getServerSessionSnapshot
  );

  const smsMetrics = useSyncExternalStore(
    subscribeToSmsMetrics,
    getClientSmsMetricsSnapshot,
    getServerSmsMetricsSnapshot
  );

  const isAuthenticated = currentUser !== null;
  const facilityMode: FacilityMode = currentUser?.facilityMode ?? "clinic";
  const smsCredits = smsMetrics.credits[facilityMode];
  const staffCallsSaved = smsMetrics.staffCallsSaved[facilityMode];

  const [activeView, setActiveView] = useState<WorkspaceView>("staff");
  const [selectedPatientId, setSelectedPatientId] = useState<string | null>(
    null
  );
  const [isAddDrawerOpen, setIsAddDrawerOpen] = useState(false);
  const [isArchModalOpen, setIsArchModalOpen] = useState(false);
  const [customAvgFeeBdt, setCustomAvgFeeBdt] = useState<number | null>(null);
  const [monthlyPlanBdt, setMonthlyPlanBdtState] = useState<number>(
    DEFAULT_MONTHLY_PLAN_BDT
  );
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const dismissToast = useCallback(() => {
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
      toastTimerRef.current = null;
    }
    setToastMessage(null);
  }, []);

  const showToast = useCallback((message: string) => {
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
    }
    setToastMessage(message);
    toastTimerRef.current = setTimeout(() => {
      setToastMessage(null);
      toastTimerRef.current = null;
    }, TOAST_AUTO_DISMISS_MS);
  }, []);

  const avgFeeBdt =
    customAvgFeeBdt ?? currentUser?.defaultAvgFeeBdt ?? DEFAULT_CLINIC_FEE_BDT;

  const filteredFacilityPatients = useMemo(() => {
    const modePatients = snapshot.patients.filter(
      (patient) => patient.facilityMode === facilityMode
    );
    return sortPatientsForPriorityQueue(modePatients);
  }, [snapshot.patients, facilityMode]);

  const selectedPatient = useMemo(() => {
    if (filteredFacilityPatients.length === 0) return null;
    if (selectedPatientId) {
      const exactMatch = filteredFacilityPatients.find(
        (patient) => patient.id === selectedPatientId
      );
      if (exactMatch) return exactMatch;
    }
    return filteredFacilityPatients[0];
  }, [filteredFacilityPatients, selectedPatientId]);

  const effectiveSelectedPatientId = selectedPatient?.id ?? null;

  const monthlyTrendData = useMemo<MonthlyReturnDatum[]>(() => {
    const baselineConfirmedCount = facilityMode === "clinic" ? 2 : 1;
    const currentConfirmedCount = filteredFacilityPatients.filter(
      (patient) => patient.callOutcome === "confirmed"
    ).length;
    const newlyConfirmedDelta = Math.max(
      0,
      currentConfirmedCount - baselineConfirmedCount
    );

    return MONTHLY_RETURN_BASELINE.map((datum, index) => {
      if (index !== MONTHLY_RETURN_BASELINE.length - 1) {
        return datum;
      }
      return {
        ...datum,
        withCareLoop: Math.min(96, datum.withCareLoop + newlyConfirmedDelta * 4),
      };
    });
  }, [facilityMode, filteredFacilityPatients]);

  const establishUserSession = useCallback(
    (user: DemoUser) => {
      commitSessionUser(user);
      setActiveView("staff");
      setIsAddDrawerOpen(false);
      setIsArchModalOpen(false);
      setCustomAvgFeeBdt(null);
      setMonthlyPlanBdtState(DEFAULT_MONTHLY_PLAN_BDT);

      const rankedForMode = sortPatientsForPriorityQueue(
        snapshot.patients.filter(
          (patient) => patient.facilityMode === user.facilityMode
        )
      );
      setSelectedPatientId(rankedForMode[0]?.id ?? null);
      showToast(`Signed in to ${user.facilityName} as ${user.fullName}`);
    },
    [showToast, snapshot.patients]
  );

  const login = useCallback(
    (email: string, password: string): { ok: boolean; error?: string } => {
      const matchedUser = authenticateDemoCredentials(email, password);
      if (!matchedUser) {
        return {
          ok: false,
          error:
            "Invalid email or password. Use one of the demo clinic or diagnostic accounts.",
        };
      }

      establishUserSession(matchedUser);
      return { ok: true };
    },
    [establishUserSession]
  );

  const loginAsFacility = useCallback(
    (mode: FacilityMode) => {
      const demoUser = getDemoUserByMode(mode);
      establishUserSession(demoUser);
    },
    [establishUserSession]
  );

  const logout = useCallback(() => {
    commitSessionUser(null);
    setActiveView("staff");
    setIsAddDrawerOpen(false);
    setIsArchModalOpen(false);
    setCustomAvgFeeBdt(null);
    setSelectedPatientId(null);
    showToast("Signed out of CareLoop");
  }, [showToast]);

  const setFacilityMode = useCallback(
    (mode: FacilityMode) => {
      loginAsFacility(mode);
    },
    [loginAsFacility]
  );

  const setAvgFeeBdt = useCallback((fee: number) => {
    const normalized = Number.isFinite(fee) ? Math.max(0, Math.round(fee)) : 0;
    setCustomAvgFeeBdt(normalized);
  }, []);

  const setMonthlyPlanBdt = useCallback((plan: number) => {
    const normalized = Number.isFinite(plan)
      ? Math.max(0, Math.round(plan))
      : 0;
    setMonthlyPlanBdtState(normalized);
  }, []);

  const addPatient = useCallback(
    (input: NewPatientInput): PatientRecord => {
      const daysOverdue = calculateDaysOverdue(input.nextFollowUpDate);
      const defaultTone: SmsTone =
        input.facilityMode === "diagnostic"
          ? "lab"
          : daysOverdue > 0
            ? "urgent"
            : "friendly";

      const defaultDoctorOrTest =
        input.doctorOrTest?.trim() ||
        (input.facilityMode === "diagnostic"
          ? `${input.careTrack} Repeat Panel`
          : "Duty Follow-Up Physician");

      const created = hydratePatientRisk({
        id: generatePatientId(input.facilityMode),
        name: input.name.trim(),
        phone: input.phone.trim(),
        facilityMode: input.facilityMode,
        careTrack: input.careTrack,
        doctorOrTest: defaultDoctorOrTest,
        nextFollowUpDate: input.nextFollowUpDate,
        daysOverdue,
        attendanceHistory: input.attendanceHistory,
        smsSent: false,
        smsReplied: false,
        smsTone: defaultTone,
        callOutcome: "pending",
        callAttempts: 0,
      });

      updateStoreSnapshot((prev) => ({
        ...prev,
        patients: [created, ...prev.patients],
        updatedAt: new Date().toISOString(),
      }));

      setSelectedPatientId(created.id);
      showToast(
        `${created.name} added — Dropout Risk ${created.dropoutScore}% (${created.riskBand.toUpperCase()})`
      );

      return created;
    },
    [showToast]
  );

  const importNotebookBatch = useCallback((): PatientRecord[] => {
    const batch = getNotebookImportBatch();
    let imported: PatientRecord[] = [];

    updateStoreSnapshot((prev) => {
      const existingIds = new Set(prev.patients.map((p) => p.id));
      const existingPhones = new Set(prev.patients.map((p) => p.phone));
      const newRecords = batch.filter(
        (candidate) =>
          !existingIds.has(candidate.id) && !existingPhones.has(candidate.phone)
      );
      imported = newRecords;

      if (newRecords.length === 0) {
        return {
          ...prev,
          hasImportedNotebook: true,
        };
      }

      return {
        ...prev,
        patients: [...newRecords, ...prev.patients],
        hasImportedNotebook: true,
        updatedAt: new Date().toISOString(),
      };
    });

    if (imported.length > 0) {
      const topImported = sortPatientsForPriorityQueue(imported)[0];
      if (topImported && facilityMode === "clinic") {
        setSelectedPatientId(topImported.id);
      }
      showToast(
        `Imported ${imported.length} clinic notebook patients and ranked dropout risk`
      );
    } else {
      showToast("Sample clinic notebook patients are already loaded");
    }

    return imported;
  }, [facilityMode, showToast]);

  const sendSmsReminder = useCallback(
    (patientId: string) => {
      const currentBalance =
        getClientSmsMetricsSnapshot().credits[facilityMode];
      if (currentBalance < 1) {
        showToast(
          "No SMS credits remaining — buy a Bangla SMS pack from Manager Dashboard"
        );
        return;
      }

      let targetName = "";

      updateStoreSnapshot((prev) => ({
        ...prev,
        patients: prev.patients.map((patient) => {
          if (patient.id !== patientId) return patient;
          targetName = patient.name;
          return hydratePatientRisk({
            id: patient.id,
            name: patient.name,
            phone: patient.phone,
            facilityMode: patient.facilityMode,
            careTrack: patient.careTrack,
            doctorOrTest: patient.doctorOrTest,
            nextFollowUpDate: patient.nextFollowUpDate,
            daysOverdue: patient.daysOverdue,
            attendanceHistory: patient.attendanceHistory,
            smsSent: true,
            smsReplied: patient.smsReplied,
            smsTone: patient.smsTone,
            lastSmsTimestamp: formatCurrentTimeLabel(),
            callOutcome: patient.callOutcome,
            callAttempts: patient.callAttempts,
            recoveredVia: patient.recoveredVia,
            staffNote: patient.staffNote,
          });
        }),
        updatedAt: new Date().toISOString(),
      }));

      if (targetName) {
        const updatedMetrics = updateSmsMetrics((prev) => ({
          credits: {
            ...prev.credits,
            [facilityMode]: Math.max(0, prev.credits[facilityMode] - 1),
          },
          staffCallsSaved: {
            ...prev.staffCallsSaved,
            [facilityMode]: prev.staffCallsSaved[facilityMode] + 1,
          },
        }));
        showToast(
          `Bangla SMS reminder sent to ${targetName} (${updatedMetrics.credits[facilityMode].toLocaleString()} credits left)`
        );
      }
    },
    [facilityMode, showToast]
  );

  const sendBulkSms = useCallback(
    (targets: BulkSmsTarget[]): boolean => {
      if (targets.length === 0) return false;

      const currentBalance =
        getClientSmsMetricsSnapshot().credits[facilityMode];
      if (currentBalance < targets.length) {
        showToast(
          `Not enough SMS credits (${currentBalance.toLocaleString()} left, ${targets.length} required)`
        );
        return false;
      }

      const targetToneMap = new Map<string, SmsTone>();
      for (const target of targets) {
        targetToneMap.set(target.patientId, target.tone);
      }

      const timestamp = formatCurrentTimeLabel();
      let sentCount = 0;

      updateStoreSnapshot((prev) => ({
        ...prev,
        patients: prev.patients.map((patient) => {
          const assignedTone = targetToneMap.get(patient.id);
          if (!assignedTone) return patient;
          sentCount += 1;
          return hydratePatientRisk({
            id: patient.id,
            name: patient.name,
            phone: patient.phone,
            facilityMode: patient.facilityMode,
            careTrack: patient.careTrack,
            doctorOrTest: patient.doctorOrTest,
            nextFollowUpDate: patient.nextFollowUpDate,
            daysOverdue: patient.daysOverdue,
            attendanceHistory: patient.attendanceHistory,
            smsSent: true,
            smsReplied: patient.smsReplied,
            smsTone: assignedTone,
            lastSmsTimestamp: timestamp,
            callOutcome: patient.callOutcome,
            callAttempts: patient.callAttempts,
            recoveredVia: patient.recoveredVia,
            staffNote: patient.staffNote,
          });
        }),
        updatedAt: new Date().toISOString(),
      }));

      if (sentCount === 0) return false;

      const updatedMetrics = updateSmsMetrics((prev) => ({
        credits: {
          ...prev.credits,
          [facilityMode]: Math.max(0, prev.credits[facilityMode] - sentCount),
        },
        staffCallsSaved: {
          ...prev.staffCallsSaved,
          [facilityMode]: prev.staffCallsSaved[facilityMode] + sentCount,
        },
      }));

      showToast(
        `Sent ${sentCount} Bangla SMS ${sentCount === 1 ? "reminder" : "reminders"} (${updatedMetrics.credits[facilityMode].toLocaleString()} credits left)`
      );
      return true;
    },
    [facilityMode, showToast]
  );

  const buySmsPack = useCallback(
    (credits: number, priceBdt: number, packName: string) => {
      const normalizedCredits = Math.max(0, Math.round(credits));
      if (normalizedCredits === 0) return;

      const updatedMetrics = updateSmsMetrics((prev) => ({
        ...prev,
        credits: {
          ...prev.credits,
          [facilityMode]: prev.credits[facilityMode] + normalizedCredits,
        },
      }));

      showToast(
        `Added ${normalizedCredits.toLocaleString()} SMS credits (${packName} · BDT ${priceBdt.toLocaleString()}) — Balance: ${updatedMetrics.credits[facilityMode].toLocaleString()}`
      );
    },
    [facilityMode, showToast]
  );

  const updateSmsTone = useCallback((patientId: string, tone: SmsTone) => {
    updateStoreSnapshot((prev) => ({
      ...prev,
      patients: prev.patients.map((patient) =>
        patient.id === patientId ? { ...patient, smsTone: tone } : patient
      ),
      updatedAt: new Date().toISOString(),
    }));
  }, []);

  const logCallOutcome = useCallback(
    (
      patientId: string,
      outcome: Exclude<CallOutcome, "pending">,
      staffNote?: string
    ) => {
      let targetName = "";
      const cleanedNote = staffNote?.trim();

      updateStoreSnapshot((prev) => ({
        ...prev,
        patients: prev.patients.map((patient) => {
          if (patient.id !== patientId) return patient;
          targetName = patient.name;

          const nextRecoveredVia =
            outcome === "confirmed"
              ? (patient.recoveredVia ?? "Priority Call")
              : patient.recoveredVia;

          return hydratePatientRisk({
            id: patient.id,
            name: patient.name,
            phone: patient.phone,
            facilityMode: patient.facilityMode,
            careTrack: patient.careTrack,
            doctorOrTest: patient.doctorOrTest,
            nextFollowUpDate: patient.nextFollowUpDate,
            daysOverdue: patient.daysOverdue,
            attendanceHistory: patient.attendanceHistory,
            smsSent: patient.smsSent,
            smsReplied: patient.smsReplied,
            smsTone: patient.smsTone,
            lastSmsTimestamp: patient.lastSmsTimestamp,
            callOutcome: outcome,
            callAttempts: patient.callAttempts + 1,
            recoveredVia: nextRecoveredVia,
            staffNote:
              cleanedNote !== undefined && cleanedNote.length > 0
                ? cleanedNote
                : patient.staffNote,
          });
        }),
        updatedAt: new Date().toISOString(),
      }));

      if (!targetName) return;

      if (outcome === "confirmed") {
        showToast(`Visit confirmed for ${targetName} — added to recovered ROI`);
      } else if (outcome === "no_answer") {
        showToast(`Logged No Answer for ${targetName} — kept in priority queue`);
      } else {
        showToast(`Updated follow-up status for ${targetName}`);
      }
    },
    [showToast]
  );

  const reschedulePatient = useCallback(
    (patientId: string, addDays: number, staffNote?: string) => {
      let targetName = "";
      const newDate = addDaysToIsoDate(getTodayIsoDate(), addDays);
      const newDaysOverdue = calculateDaysOverdue(newDate);
      const cleanedNote = staffNote?.trim();

      updateStoreSnapshot((prev) => ({
        ...prev,
        patients: prev.patients.map((patient) => {
          if (patient.id !== patientId) return patient;
          targetName = patient.name;

          return hydratePatientRisk({
            id: patient.id,
            name: patient.name,
            phone: patient.phone,
            facilityMode: patient.facilityMode,
            careTrack: patient.careTrack,
            doctorOrTest: patient.doctorOrTest,
            nextFollowUpDate: newDate,
            daysOverdue: newDaysOverdue,
            attendanceHistory: patient.attendanceHistory,
            smsSent: patient.smsSent,
            smsReplied: patient.smsReplied,
            smsTone:
              patient.facilityMode === "diagnostic" ? "lab" : "friendly",
            lastSmsTimestamp: patient.lastSmsTimestamp,
            callOutcome: "rescheduled",
            callAttempts: patient.callAttempts + 1,
            recoveredVia: patient.recoveredVia,
            staffNote:
              cleanedNote !== undefined && cleanedNote.length > 0
                ? cleanedNote
                : `Rescheduled +${addDays} days to ${newDate}`,
          });
        }),
        updatedAt: new Date().toISOString(),
      }));

      if (targetName) {
        showToast(`Rescheduled ${targetName} to ${newDate} (+${addDays} days)`);
      }
    },
    [showToast]
  );

  const resetDemo = useCallback(() => {
    const fresh = resetStoreSnapshot();
    resetSmsMetrics();
    setActiveView("staff");
    setIsAddDrawerOpen(false);
    setIsArchModalOpen(false);
    setCustomAvgFeeBdt(null);
    setMonthlyPlanBdtState(DEFAULT_MONTHLY_PLAN_BDT);

    const activeMode: FacilityMode = currentUser?.facilityMode ?? "clinic";
    const topForFacility = sortPatientsForPriorityQueue(
      fresh.patients.filter((patient) => patient.facilityMode === activeMode)
    )[0];
    setSelectedPatientId(topForFacility?.id ?? null);
    showToast("Demo reset to initial CareLoop dataset");
  }, [currentUser, showToast]);

  const value = useMemo<CareLoopContextValue>(
    () => ({
      currentUser,
      isAuthenticated,
      login,
      loginAsFacility,
      logout,
      patients: snapshot.patients,
      filteredFacilityPatients,
      facilityMode,
      activeView,
      selectedPatientId: effectiveSelectedPatientId,
      selectedPatient,
      isAddDrawerOpen,
      isArchModalOpen,
      avgFeeBdt,
      monthlyPlanBdt,
      smsCredits,
      staffCallsSaved,
      hasImportedNotebook: snapshot.hasImportedNotebook,
      toastMessage,
      monthlyTrendData,
      setFacilityMode,
      setActiveView,
      setSelectedPatientId,
      setIsAddDrawerOpen,
      setIsArchModalOpen,
      setAvgFeeBdt,
      setMonthlyPlanBdt,
      showToast,
      dismissToast,
      addPatient,
      importNotebookBatch,
      sendSmsReminder,
      sendBulkSms,
      buySmsPack,
      updateSmsTone,
      logCallOutcome,
      reschedulePatient,
      resetDemo,
    }),
    [
      currentUser,
      isAuthenticated,
      login,
      loginAsFacility,
      logout,
      snapshot.patients,
      snapshot.hasImportedNotebook,
      filteredFacilityPatients,
      facilityMode,
      activeView,
      effectiveSelectedPatientId,
      selectedPatient,
      isAddDrawerOpen,
      isArchModalOpen,
      avgFeeBdt,
      monthlyPlanBdt,
      smsCredits,
      staffCallsSaved,
      toastMessage,
      monthlyTrendData,
      setFacilityMode,
      setAvgFeeBdt,
      setMonthlyPlanBdt,
      showToast,
      dismissToast,
      addPatient,
      importNotebookBatch,
      sendSmsReminder,
      sendBulkSms,
      buySmsPack,
      updateSmsTone,
      logCallOutcome,
      reschedulePatient,
      resetDemo,
    ]
  );

  return (
    <CareLoopContext.Provider value={value}>
      {children}
    </CareLoopContext.Provider>
  );
}

export function useCareLoop(): CareLoopContextValue {
  const ctx = useContext(CareLoopContext);
  if (!ctx) {
    throw new Error("useCareLoop must be used inside a CareLoopProvider");
  }
  return ctx;
}
