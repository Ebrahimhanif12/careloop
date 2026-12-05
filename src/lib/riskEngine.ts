import type { PatientRecord, RiskBand } from "@/types/patient";

const MS_PER_DAY = 86_400_000;

function parseIsoCalendarDateToUtcMs(isoDate: string): number | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate.trim());
  if (!match) return null;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);

  if (month < 1 || month > 12 || day < 1 || day > 31) return null;

  const utcMs = Date.UTC(year, month - 1, day);
  const check = new Date(utcMs);
  if (
    check.getUTCFullYear() !== year ||
    check.getUTCMonth() !== month - 1 ||
    check.getUTCDate() !== day
  ) {
    return null;
  }

  return utcMs;
}

/**
 * Returns today's calendar date as YYYY-MM-DD using UTC components so SSR
 * and browser hydration never disagree on calendar boundaries.
 */
export function getTodayIsoDate(referenceDate: Date = new Date()): string {
  const year = referenceDate.getUTCFullYear();
  const month = String(referenceDate.getUTCMonth() + 1).padStart(2, "0");
  const day = String(referenceDate.getUTCDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/**
 * Adds a signed integer number of calendar days to an ISO YYYY-MM-DD string
 * using UTC midnight arithmetic to avoid timezone/DST drift.
 */
export function addDaysToIsoDate(isoDate: string, deltaDays: number): string {
  const baseUtcMs = parseIsoCalendarDateToUtcMs(isoDate);
  if (baseUtcMs === null) return isoDate;

  const shifted = new Date(baseUtcMs + deltaDays * MS_PER_DAY);
  return getTodayIsoDate(shifted);
}

/**
 * Deterministic calendar-day difference between today and a scheduled ISO YYYY-MM-DD date.
 * Positive values mean overdue (date is in the past); negative values mean upcoming.
 */
export function calculateDaysOverdue(
  isoDate: string,
  referenceDate: Date = new Date()
): number {
  const dueUtcMs = parseIsoCalendarDateToUtcMs(isoDate);
  if (dueUtcMs === null) return 0;

  const todayUtcMs = Date.UTC(
    referenceDate.getUTCFullYear(),
    referenceDate.getUTCMonth(),
    referenceDate.getUTCDate()
  );

  return Math.round((todayUtcMs - dueUtcMs) / MS_PER_DAY);
}

export type RiskEvaluationInput = Pick<
  PatientRecord,
  | "attendanceHistory"
  | "daysOverdue"
  | "smsSent"
  | "smsReplied"
  | "careTrack"
  | "callOutcome"
>;

export interface RiskEvaluationResult {
  dropoutScore: number;
  riskBand: RiskBand;
  riskReasons: string[];
}

/**
 * Deterministic, explainable dropout risk engine (zero clinical or medical logic).
 * Evaluates scheduling adherence, overdue timing, SMS response, and care-track cadence.
 */
export function evaluateDropoutRisk(
  input: RiskEvaluationInput
): RiskEvaluationResult {
  if (input.callOutcome === "confirmed") {
    return {
      dropoutScore: 12,
      riskBand: "low",
      riskReasons: ["Visit confirmed by staff"],
    };
  }

  let score = 20;
  const riskReasons: string[] = [];

  // 1. Attendance history
  if (input.attendanceHistory === "missed_before") {
    score += 30;
    riskReasons.push("Missed a previous follow-up");
  } else if (input.attendanceHistory === "first_visit") {
    score += 12;
    riskReasons.push("First follow-up — habit not yet formed");
  } else {
    riskReasons.push("Consistent past attendance");
  }

  // 2. Schedule timing (daysOverdue)
  if (input.daysOverdue > 14) {
    score += 30;
    riskReasons.push(`Overdue by ${input.daysOverdue} days`);
  } else if (input.daysOverdue >= 1) {
    score += 20;
    riskReasons.push(
      `Overdue by ${input.daysOverdue} ${input.daysOverdue === 1 ? "day" : "days"}`
    );
  } else if (input.daysOverdue >= -3) {
    score += 10;
    riskReasons.push("Follow-up due within 3 days");
  }

  // 3. SMS engagement
  if (input.smsSent && !input.smsReplied) {
    score += 12;
    riskReasons.push("No reply to previous SMS reminder");
  } else if (input.smsReplied) {
    score -= 20;
    riskReasons.push("Replied to SMS reminder");
  }

  // 4. Chronic care cadence weight (scheduling cycle only)
  if (input.careTrack === "Diabetes" || input.careTrack === "Diabetes & BP") {
    score += 8;
    riskReasons.push("Long-term glycemic monitoring track");
  } else if (input.careTrack === "High Blood Pressure") {
    score += 6;
    riskReasons.push("Silent hypertension monitoring track");
  } else {
    score += 5;
    riskReasons.push("Recurring lab test cycle");
  }

  const dropoutScore = Math.max(5, Math.min(96, score));
  const riskBand: RiskBand =
    dropoutScore >= 70 ? "high" : dropoutScore >= 40 ? "medium" : "low";

  return {
    dropoutScore,
    riskBand,
    riskReasons,
  };
}

/**
 * Single source of truth for hydrating dropoutScore, riskBand, and riskReasons
 * onto any seed, imported, newly created, or mutated PatientRecord.
 */
export function hydratePatientRisk(
  patient: Omit<PatientRecord, "dropoutScore" | "riskBand" | "riskReasons">
): PatientRecord {
  const evaluated = evaluateDropoutRisk(patient);
  return {
    ...patient,
    dropoutScore: evaluated.dropoutScore,
    riskBand: evaluated.riskBand,
    riskReasons: evaluated.riskReasons,
  };
}
