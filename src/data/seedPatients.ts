import {
  addDaysToIsoDate,
  getTodayIsoDate,
  hydratePatientRisk,
} from "@/lib/riskEngine";
import type { MonthlyReturnDatum, PatientRecord } from "@/types/patient";

interface SeedPatientSpec {
  id: string;
  name: string;
  phone: string;
  facilityMode: PatientRecord["facilityMode"];
  careTrack: PatientRecord["careTrack"];
  doctorOrTest: string;
  daysOverdue: number;
  attendanceHistory: PatientRecord["attendanceHistory"];
  smsSent: boolean;
  smsReplied: boolean;
  smsTone: PatientRecord["smsTone"];
  lastSmsTimestamp?: string;
  callOutcome: PatientRecord["callOutcome"];
  callAttempts: number;
  recoveredVia?: PatientRecord["recoveredVia"];
  staffNote?: string;
}

function buildSeedRecords(
  specs: SeedPatientSpec[],
  todayIso: string
): PatientRecord[] {
  return specs.map((spec) => {
    const nextFollowUpDate = addDaysToIsoDate(todayIso, -spec.daysOverdue);
    return hydratePatientRisk({
      id: spec.id,
      name: spec.name,
      phone: spec.phone,
      facilityMode: spec.facilityMode,
      careTrack: spec.careTrack,
      doctorOrTest: spec.doctorOrTest,
      nextFollowUpDate,
      daysOverdue: spec.daysOverdue,
      attendanceHistory: spec.attendanceHistory,
      smsSent: spec.smsSent,
      smsReplied: spec.smsReplied,
      smsTone: spec.smsTone,
      lastSmsTimestamp: spec.lastSmsTimestamp,
      callOutcome: spec.callOutcome,
      callAttempts: spec.callAttempts,
      recoveredVia: spec.recoveredVia,
      staffNote: spec.staffNote,
    });
  });
}

const INITIAL_SEED_SPECS: SeedPatientSpec[] = [
  // Clinic Mode (8 patients)
  {
    id: "cl-1",
    name: "Md. Abdul Karim",
    phone: "01712-458921",
    facilityMode: "clinic",
    careTrack: "Diabetes & BP",
    doctorOrTest: "Dr. Mahmudul Hasan",
    daysOverdue: 21,
    attendanceHistory: "missed_before",
    smsSent: true,
    smsReplied: false,
    smsTone: "urgent",
    lastSmsTimestamp: "2 days ago · 09:15 AM",
    callOutcome: "pending",
    callAttempts: 0,
  },
  {
    id: "cl-2",
    name: "Begum Rokeya Sultana",
    phone: "01819-334102",
    facilityMode: "clinic",
    careTrack: "Diabetes",
    doctorOrTest: "Dr. Farzana Chowdhury",
    daysOverdue: 15,
    attendanceHistory: "missed_before",
    smsSent: false,
    smsReplied: false,
    smsTone: "urgent",
    callOutcome: "pending",
    callAttempts: 0,
  },
  {
    id: "cl-3",
    name: "Md. Rafiqul Islam",
    phone: "01715-882014",
    facilityMode: "clinic",
    careTrack: "High Blood Pressure",
    doctorOrTest: "Dr. Mahmudul Hasan",
    daysOverdue: 9,
    attendanceHistory: "missed_before",
    smsSent: false,
    smsReplied: false,
    smsTone: "urgent",
    callOutcome: "no_answer",
    callAttempts: 1,
    staffNote: "Phone rang without answer — retry in evening",
  },
  {
    id: "cl-4",
    name: "Nasima Akter",
    phone: "01911-620455",
    facilityMode: "clinic",
    careTrack: "Diabetes",
    doctorOrTest: "Dr. Farzana Chowdhury",
    daysOverdue: -1,
    attendanceHistory: "first_visit",
    smsSent: true,
    smsReplied: false,
    smsTone: "friendly",
    lastSmsTimestamp: "Yesterday · 07:00 AM",
    callOutcome: "pending",
    callAttempts: 0,
  },
  {
    id: "cl-5",
    name: "Shamsul Haque",
    phone: "01711-294833",
    facilityMode: "clinic",
    careTrack: "High Blood Pressure",
    doctorOrTest: "Dr. Tanvir Ahmed",
    daysOverdue: 4,
    attendanceHistory: "regular",
    smsSent: false,
    smsReplied: false,
    smsTone: "urgent",
    callOutcome: "pending",
    callAttempts: 0,
  },
  {
    id: "cl-6",
    name: "Farida Yasmin",
    phone: "01674-510922",
    facilityMode: "clinic",
    careTrack: "Diabetes",
    doctorOrTest: "Dr. Farzana Chowdhury",
    daysOverdue: -6,
    attendanceHistory: "regular",
    smsSent: true,
    smsReplied: true,
    smsTone: "friendly",
    lastSmsTimestamp: "Today · 08:10 AM",
    callOutcome: "confirmed",
    callAttempts: 0,
    recoveredVia: "SMS",
    staffNote: "Confirmed morning slot via Bangla SMS reply",
  },
  {
    id: "cl-7",
    name: "Md. Nurul Amin",
    phone: "01730-901244",
    facilityMode: "clinic",
    careTrack: "High Blood Pressure",
    doctorOrTest: "Dr. Tanvir Ahmed",
    daysOverdue: -10,
    attendanceHistory: "regular",
    smsSent: true,
    smsReplied: false,
    smsTone: "friendly",
    lastSmsTimestamp: "Yesterday · 10:30 AM",
    callOutcome: "confirmed",
    callAttempts: 1,
    recoveredVia: "Priority Call",
    staffNote: "Spoke with family — booked 11:00 AM return visit",
  },
  {
    id: "cl-8",
    name: "Taslima Begum",
    phone: "01817-774310",
    facilityMode: "clinic",
    careTrack: "Diabetes & BP",
    doctorOrTest: "Dr. Mahmudul Hasan",
    daysOverdue: 2,
    attendanceHistory: "first_visit",
    smsSent: false,
    smsReplied: false,
    smsTone: "urgent",
    callOutcome: "pending",
    callAttempts: 0,
  },

  // Diagnostic Mode (4 patients)
  {
    id: "dg-1",
    name: "Humayun Kabir",
    phone: "01718-449012",
    facilityMode: "diagnostic",
    careTrack: "HbA1c / Blood Sugar",
    doctorOrTest: "3-Month HbA1c & Fasting Panel",
    daysOverdue: 18,
    attendanceHistory: "missed_before",
    smsSent: true,
    smsReplied: false,
    smsTone: "lab",
    lastSmsTimestamp: "3 days ago · 07:05 AM",
    callOutcome: "pending",
    callAttempts: 0,
  },
  {
    id: "dg-2",
    name: "Salma Khatun",
    phone: "01914-883211",
    facilityMode: "diagnostic",
    careTrack: "Lipid Profile",
    doctorOrTest: "Fasting Lipid Profile Repeat",
    daysOverdue: 10,
    attendanceHistory: "missed_before",
    smsSent: false,
    smsReplied: false,
    smsTone: "lab",
    callOutcome: "pending",
    callAttempts: 0,
  },
  {
    id: "dg-3",
    name: "Mizanur Rahman",
    phone: "01755-120988",
    facilityMode: "diagnostic",
    careTrack: "Thyroid / CBC",
    doctorOrTest: "TSH + Complete Blood Count",
    daysOverdue: -2,
    attendanceHistory: "first_visit",
    smsSent: false,
    smsReplied: false,
    smsTone: "lab",
    callOutcome: "pending",
    callAttempts: 0,
  },
  {
    id: "dg-4",
    name: "Rehana Parvin",
    phone: "01841-665090",
    facilityMode: "diagnostic",
    careTrack: "HbA1c / Blood Sugar",
    doctorOrTest: "Quarterly Blood Sugar Test",
    daysOverdue: -8,
    attendanceHistory: "regular",
    smsSent: true,
    smsReplied: true,
    smsTone: "lab",
    lastSmsTimestamp: "Today · 07:45 AM",
    callOutcome: "confirmed",
    callAttempts: 0,
    recoveredVia: "SMS",
    staffNote: "Confirmed 8:00 AM sample collection slot",
  },
];

const NOTEBOOK_IMPORT_SPECS: SeedPatientSpec[] = [
  {
    id: "nb-1",
    name: "Md. Jahangir Alam",
    phone: "01716-309122",
    facilityMode: "clinic",
    careTrack: "Diabetes",
    doctorOrTest: "Dr. Mahmudul Hasan",
    daysOverdue: 19,
    attendanceHistory: "missed_before",
    smsSent: false,
    smsReplied: false,
    smsTone: "urgent",
    callOutcome: "pending",
    callAttempts: 0,
    staffNote: "Imported from clinic paper register (Page 14)",
  },
  {
    id: "nb-2",
    name: "Sufia Begum",
    phone: "01822-551908",
    facilityMode: "clinic",
    careTrack: "High Blood Pressure",
    doctorOrTest: "Dr. Farzana Chowdhury",
    daysOverdue: 11,
    attendanceHistory: "missed_before",
    smsSent: false,
    smsReplied: false,
    smsTone: "urgent",
    callOutcome: "pending",
    callAttempts: 0,
    staffNote: "Imported from clinic paper register (Page 14)",
  },
  {
    id: "nb-3",
    name: "Anwar Hossain",
    phone: "01721-889401",
    facilityMode: "clinic",
    careTrack: "Diabetes",
    doctorOrTest: "Dr. Tanvir Ahmed",
    daysOverdue: -3,
    attendanceHistory: "first_visit",
    smsSent: false,
    smsReplied: false,
    smsTone: "friendly",
    callOutcome: "pending",
    callAttempts: 0,
    staffNote: "Imported from clinic paper register (Page 15)",
  },
  {
    id: "nb-4",
    name: "Khaleda Akter",
    phone: "01912-447610",
    facilityMode: "clinic",
    careTrack: "High Blood Pressure",
    doctorOrTest: "Dr. Farzana Chowdhury",
    daysOverdue: -12,
    attendanceHistory: "regular",
    smsSent: false,
    smsReplied: false,
    smsTone: "friendly",
    callOutcome: "pending",
    callAttempts: 0,
    staffNote: "Imported from clinic paper register (Page 15)",
  },
];

/**
 * Generates the 12 initial patients (8 Clinic + 4 Diagnostic) anchored relative to
 */
export function getInitialSeedPatients(
  referenceDate: Date = new Date()
): PatientRecord[] {
  const todayIso = getTodayIsoDate(referenceDate);
  return buildSeedRecords(INITIAL_SEED_SPECS, todayIso);
}

/**
 * Generates the 4 extra Clinic Mode patients for the 1-click "Import Clinic Notebook" demo flow.
 */
export function getNotebookImportBatch(
  referenceDate: Date = new Date()
): PatientRecord[] {
  const todayIso = getTodayIsoDate(referenceDate);
  return buildSeedRecords(NOTEBOOK_IMPORT_SPECS, todayIso);
}

/**
 * 6-month baseline chronic-care follow-up return rate (%) comparing paper notebooks vs. CareLoop.
 */
export const MONTHLY_RETURN_BASELINE: MonthlyReturnDatum[] = [
  { month: "Jul", notebookBaseline: 36, withCareLoop: 65 },
  { month: "Aug", notebookBaseline: 38, withCareLoop: 67 },
  { month: "Sep", notebookBaseline: 37, withCareLoop: 68 },
  { month: "Oct", notebookBaseline: 39, withCareLoop: 70 },
  { month: "Nov", notebookBaseline: 40, withCareLoop: 71 },
  { month: "Dec", notebookBaseline: 38, withCareLoop: 72 },
];
