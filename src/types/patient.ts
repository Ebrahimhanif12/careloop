export type FacilityMode = "clinic" | "diagnostic";
export type WorkspaceView = "staff" | "manager";

export type CareTrack =
  | "Diabetes"
  | "High Blood Pressure"
  | "Diabetes & BP"
  | "HbA1c / Blood Sugar"
  | "Lipid Profile"
  | "Thyroid / CBC";

export type AttendanceHistory = "first_visit" | "regular" | "missed_before";
export type CallOutcome = "pending" | "confirmed" | "rescheduled" | "no_answer";
export type SmsTone = "friendly" | "urgent" | "lab";
export type RiskBand = "high" | "medium" | "low";

export interface PatientRecord {
  id: string;
  name: string;
  phone: string;
  facilityMode: FacilityMode;
  careTrack: CareTrack;
  doctorOrTest: string;
  nextFollowUpDate: string; // ISO YYYY-MM-DD
  daysOverdue: number; // positive = overdue, negative = upcoming
  attendanceHistory: AttendanceHistory;
  smsSent: boolean;
  smsReplied: boolean;
  smsTone: SmsTone;
  lastSmsTimestamp?: string;
  callOutcome: CallOutcome;
  callAttempts: number;
  recoveredVia?: "SMS" | "Priority Call";
  staffNote?: string;
  dropoutScore: number; // 5-96
  riskBand: RiskBand;
  riskReasons: string[];
}

export interface MonthlyReturnDatum {
  month: string;
  notebookBaseline: number;
  withCareLoop: number;
}

export interface NewPatientInput {
  name: string;
  phone: string;
  facilityMode: FacilityMode;
  careTrack: CareTrack;
  nextFollowUpDate: string; // ISO YYYY-MM-DD
  attendanceHistory: AttendanceHistory;
  doctorOrTest?: string;
}

export interface DemoUser {
  id: string;
  fullName: string;
  email: string;
  role: "MANAGER" | "STAFF";
  facilityId: string;
  facilityName: string;
  facilityMode: FacilityMode;
  defaultAvgFeeBdt: number;
}

export interface CareLoopStateSnapshot {
  version: 1;
  patients: PatientRecord[];
  hasImportedNotebook: boolean;
  updatedAt: string;
}
