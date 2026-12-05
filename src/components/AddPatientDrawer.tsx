"use client";
 
import { useMemo, useState, type FormEvent } from "react";
import {
  ArrowRight,
  BookOpen,
  Calendar,
  CheckCircle2,
  FileSpreadsheet,
  MessageSquare,
  Phone,
  Plus,
  ShieldCheck,
  Smartphone,
  Upload,
  UserPlus,
  X,
} from "lucide-react";
import { useCareLoop } from "@/context/CareLoopContext";
import { addDaysToIsoDate, getTodayIsoDate } from "@/lib/riskEngine";
import { formatDateBangla, generateBanglaSms } from "@/lib/smsTemplates";
import type {
  AttendanceHistory,
  CareTrack,
  FacilityMode,
  PatientRecord,
  RiskBand,
} from "@/types/patient";
 
type DrawerTab = "quick" | "import";
 
const CLINIC_TRACKS: readonly CareTrack[] = [
  "Diabetes",
  "High Blood Pressure",
  "Diabetes & BP",
];
 
const DIAGNOSTIC_TRACKS: readonly CareTrack[] = [
  "HbA1c / Blood Sugar",
  "Lipid Profile",
  "Thyroid / CBC",
];
 
const ATTENDANCE_OPTIONS: readonly {
  id: AttendanceHistory;
  label: string;
}[] = [
  { id: "first_visit", label: "First Visit" },
  { id: "regular", label: "Regular" },
  { id: "missed_before", label: "Missed Before" },
];
 
const DATE_SHORTCUTS: readonly { label: string; days: number }[] = [
  { label: "+15 Days", days: 15 },
  { label: "+1 Month", days: 30 },
  { label: "+3 Months", days: 90 },
];
 
function getRiskVisuals(riskBand: RiskBand): {
  badge: string;
  bar: string;
  label: string;
} {
  if (riskBand === "high") {
    return {
      badge: "text-[#B91C1C] bg-[#FEF2F2] border-[#FECACA]",
      bar: "bg-[#B91C1C]",
      label: "High Risk",
    };
  }
  if (riskBand === "medium") {
    return {
      badge: "text-[#B45309] bg-[#FFFBEB] border-[#FDE68A]",
      bar: "bg-[#B45309]",
      label: "Medium Risk",
    };
  }
  return {
    badge: "text-[#15803D] bg-[#F0FDF4] border-[#BBF7D0]",
    bar: "bg-[#15803D]",
    label: "Low Risk",
  };
}
 
function normalizeBdPhone(rawPhone: string): string | null {
  const digits = rawPhone.replace(/[\s-]/g, "");
  if (!/^01\d{9}$/.test(digits)) {
    return null;
  }
  return `${digits.slice(0, 5)}-${digits.slice(5)}`;
}
 
interface AddPatientDrawerContentProps {
  facilityMode: FacilityMode;
  facilityName: string;
  hasImportedNotebook: boolean;
  onClose: () => void;
  onAddPatient: ReturnType<typeof useCareLoop>["addPatient"];
  onImportNotebook: ReturnType<typeof useCareLoop>["importNotebookBatch"];
  onOpenInQueue: (patientId?: string) => void;
}
 
function AddPatientDrawerContent({
  facilityMode,
  facilityName,
  hasImportedNotebook,
  onClose,
  onAddPatient,
  onImportNotebook,
  onOpenInQueue,
}: AddPatientDrawerContentProps) {
  const isDiagnostic = facilityMode === "diagnostic";
  const careTracks = isDiagnostic ? DIAGNOSTIC_TRACKS : CLINIC_TRACKS;
  const todayIso = useMemo(() => getTodayIsoDate(), []);
  const defaultFollowUpDate = useMemo(
    () => addDaysToIsoDate(todayIso, 30),
    [todayIso]
  );
 
  const [activeTab, setActiveTab] = useState<DrawerTab>("quick");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [careTrack, setCareTrack] = useState<CareTrack>(careTracks[0]);
  const [nextFollowUpDate, setNextFollowUpDate] =
    useState<string>(defaultFollowUpDate);
  const [attendanceHistory, setAttendanceHistory] =
    useState<AttendanceHistory>("first_visit");
  const [doctorOrTest, setDoctorOrTest] = useState("");
  const [nameError, setNameError] = useState<string | null>(null);
  const [phoneError, setPhoneError] = useState<string | null>(null);
 
  const [savedPatient, setSavedPatient] = useState<PatientRecord | null>(null);
  const [importedBatch, setImportedBatch] = useState<PatientRecord[] | null>(
    null
  );
 
  const resetQuickForm = () => {
    setName("");
    setPhone("");
    setCareTrack(careTracks[0]);
    setNextFollowUpDate(defaultFollowUpDate);
    setAttendanceHistory("first_visit");
    setDoctorOrTest("");
    setNameError(null);
    setPhoneError(null);
    setSavedPatient(null);
    setActiveTab("quick");
  };
 
  const handleSubmitQuickEntry = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
 
    const trimmedName = name.trim();
    const formattedPhone = normalizeBdPhone(phone);
 
    let hasError = false;
    if (!trimmedName) {
      setNameError("Please enter the patient's full name.");
      hasError = true;
    } else {
      setNameError(null);
    }
 
    if (!formattedPhone) {
      setPhoneError(
        "Enter a valid 11-digit BD mobile number starting with 01 (e.g., 01712345678)."
      );
      hasError = true;
    } else {
      setPhoneError(null);
    }
 
    if (hasError || !formattedPhone) return;
 
    const created = onAddPatient({
      name: trimmedName,
      phone: formattedPhone,
      facilityMode,
      careTrack,
      nextFollowUpDate: nextFollowUpDate || defaultFollowUpDate,
      attendanceHistory,
      doctorOrTest: doctorOrTest.trim() || undefined,
    });
 
    setSavedPatient(created);
  };
 
  const handleLoadNotebook = () => {
    const imported = onImportNotebook();
    if (imported.length > 0) {
      const sorted = [...imported].sort(
        (a, b) => b.dropoutScore - a.dropoutScore
      );
      setImportedBatch(sorted);
    }
  };
 
  const importedHighRiskCount = useMemo(
    () =>
      importedBatch
        ? importedBatch.filter((item) => item.riskBand === "high").length
        : 0,
    [importedBatch]
  );
 
  const savedRiskVisuals = savedPatient
    ? getRiskVisuals(savedPatient.riskBand)
    : null;
  const savedSmsPreview = savedPatient
    ? generateBanglaSms(savedPatient, savedPatient.smsTone)
    : "";
  const savedBanglaDate = savedPatient
    ? formatDateBangla(savedPatient.nextFollowUpDate)
    : "";
 
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Add Patient Follow-up"
      className="fixed inset-0 z-50 flex justify-end"
    >
      {/* Semi-transparent Backdrop */}
      <div
        aria-hidden="true"
        onClick={onClose}
        className="fixed inset-0 bg-black/30"
      />
 
      {/* Right Slide-Over Panel */}
      <div className="relative z-10 w-full max-w-lg bg-white border-l border-[#E4E4E7] h-full flex flex-col">
        {/* Drawer Header */}
        <div className="shrink-0 flex items-start justify-between gap-3 border-b border-[#E4E4E7] px-5 py-4">
          <div className="min-w-0">
            <h2 className="text-base font-semibold text-[#09090B]">
              Add Patient Follow-up
            </h2>
            <div className="mt-1 flex items-center gap-2 text-xs text-[#52525B]">
              <span className="truncate">{facilityName}</span>
              <span className="rounded border border-[#E4E4E7] bg-[#FAFAFA] px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wide text-[#52525B]">
                {isDiagnostic ? "Diagnostic" : "Clinic"}
              </span>
            </div>
          </div>
 
          <button
            type="button"
            onClick={onClose}
            aria-label="Close drawer"
            className="rounded-md border border-[#E4E4E7] bg-white p-1.5 text-[#52525B] hover:bg-[#FAFAFA] hover:text-[#09090B] transition-colors cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
 
        {/* 2-Tab Switcher (hidden during Post-Save Confirmation View) */}
        {!savedPatient && (
          <div className="shrink-0 border-b border-[#E4E4E7] bg-[#FAFAFA] px-5 py-2.5">
            <div
              role="tablist"
              aria-label="Patient entry method"
              className="grid grid-cols-2 gap-1 rounded-md border border-[#E4E4E7] bg-white p-1"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === "quick"}
                onClick={() => {
                  setActiveTab("quick");
                  setImportedBatch(null);
                }}
                className={`inline-flex items-center justify-center gap-1.5 rounded px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                  activeTab === "quick"
                    ? "bg-[#09090B] text-white"
                    : "text-[#52525B] hover:text-[#09090B]"
                }`}
              >
                <UserPlus className="h-3.5 w-3.5" aria-hidden="true" />
                Quick Entry (&lt;15s)
              </button>
 
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === "import"}
                onClick={() => setActiveTab("import")}
                className={`inline-flex items-center justify-center gap-1.5 rounded px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                  activeTab === "import"
                    ? "bg-[#09090B] text-white"
                    : "text-[#52525B] hover:text-[#09090B]"
                }`}
              >
                <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                Import Notebook
              </button>
            </div>
          </div>
        )}
 
        {/* Drawer Body */}
        <div className="flex-1 overflow-y-auto px-5 py-5">
          {savedPatient && savedRiskVisuals ? (
            /* Post-Save "Aha" Confirmation View */
            <div className="space-y-4">
              <div className="rounded-md border border-[#BBF7D0] bg-[#F0FDF4] px-3.5 py-2.5 flex items-center gap-2">
                <CheckCircle2
                  className="h-4 w-4 shrink-0 text-[#15803D]"
                  aria-hidden="true"
                />
                <p className="text-xs font-medium text-[#15803D]">
                  Follow-up logged in CareLoop — AI risk ranked &amp; Bangla SMS
                  queued 48h prior.
                </p>
              </div>
 
              {/* 1. Calculated AI Dropout Risk Card */}
              <div className="rounded-lg border border-[#E4E4E7] bg-white p-4 space-y-3.5">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#09090B] truncate">
                      {savedPatient.name}
                    </p>
                    <div className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#52525B]">
                      <span className="inline-flex items-center gap-1 font-medium text-[#09090B] tabular-nums">
                        <Phone
                          className="h-3 w-3 text-[#0F766E]"
                          aria-hidden="true"
                        />
                        {savedPatient.phone}
                      </span>
                      <span className="rounded border border-[#E4E4E7] bg-[#FAFAFA] px-1.5 py-0.5 text-[11px] font-medium text-[#09090B]">
                        {savedPatient.careTrack}
                      </span>
                    </div>
                  </div>
 
                  <span
                    className={`shrink-0 rounded border px-2.5 py-1 text-sm font-semibold tabular-nums ${savedRiskVisuals.badge}`}
                  >
                    {savedPatient.dropoutScore}% {savedRiskVisuals.label}
                  </span>
                </div>
 
                {/* Flat Risk Progress Bar */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-[#52525B]">
                      Instant AI Dropout Risk Score
                    </span>
                    <span className="font-semibold text-[#09090B] tabular-nums">
                      {savedPatient.dropoutScore} / 100
                    </span>
                  </div>
                  <div
                    className="h-2 w-full rounded-full bg-[#F4F4F5] overflow-hidden"
                    role="progressbar"
                    aria-valuenow={savedPatient.dropoutScore}
                    aria-valuemin={0}
                    aria-valuemax={100}
                  >
                    <div
                      className={`h-full rounded-full ${savedRiskVisuals.bar}`}
                      style={{ width: `${savedPatient.dropoutScore}%` }}
                    />
                  </div>
                </div>
 
                {/* Bulleted Risk Drivers */}
                <div className="space-y-1">
                  <p className="text-[11px] font-medium uppercase tracking-wide text-[#52525B]">
                    Explainable Risk Drivers
                  </p>
                  <ul className="space-y-1">
                    {savedPatient.riskReasons.map((reason) => (
                      <li
                        key={reason}
                        className="flex items-start gap-2 text-xs text-[#09090B]"
                      >
                        <span
                          className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#52525B]"
                          aria-hidden="true"
                        />
                        <span>{reason}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
 
              {/* 2. Scheduled Bangla SMS Preview (48h before visit) */}
              <div className="rounded-lg border border-[#E4E4E7] bg-[#FAFAFA] p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <MessageSquare
                      className="h-3.5 w-3.5 text-[#0F766E]"
                      aria-hidden="true"
                    />
                    <h3 className="text-xs font-semibold text-[#09090B]">
                      Scheduled Bangla SMS Preview (48h prior)
                    </h3>
                  </div>
                  <span className="rounded border border-[#E4E4E7] bg-white px-2 py-0.5 text-[11px] font-medium text-[#09090B] font-bangla">
                    {savedBanglaDate}
                  </span>
                </div>
 
                <div className="rounded-md border border-[#E4E4E7] bg-white p-3">
                  <p className="font-bangla text-[15px] leading-relaxed text-[#09090B]">
                    {savedSmsPreview}
                  </p>
                </div>
 
                <p className="flex items-center gap-1.5 text-[11px] text-[#52525B]">
                  <Smartphone
                    className="h-3.5 w-3.5 text-[#0F766E]"
                    aria-hidden="true"
                  />
                  <span>No smartphone required · Zero medical advice</span>
                </p>
              </div>
            </div>
          ) : activeTab === "quick" ? (
            /* Tab 1: Quick Single-Patient Entry (<15s) */
            <form
              id="quick-entry-form"
              onSubmit={handleSubmitQuickEntry}
              noValidate
              className="space-y-4"
            >
              {/* Patient Name */}
              <div>
                <label
                  htmlFor="intake-patient-name"
                  className="block text-xs font-medium text-[#09090B] mb-1.5"
                >
                  Patient Name <span className="text-[#B91C1C]">*</span>
                </label>
                <input
                  id="intake-patient-name"
                  type="text"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (nameError) setNameError(null);
                  }}
                  placeholder="e.g., Md. Kamrul Islam"
                  className={`w-full rounded-md border bg-white px-3 py-2 text-sm text-[#09090B] placeholder:text-[#A1A1AA] focus:outline-none ${
                    nameError
                      ? "border-[#B91C1C] focus:border-[#B91C1C]"
                      : "border-[#E4E4E7] focus:border-[#0F766E]"
                  }`}
                />
                {nameError && (
                  <p className="mt-1 text-[11px] text-[#B91C1C]">{nameError}</p>
                )}
              </div>
 
              {/* BD Mobile Number */}
              <div>
                <label
                  htmlFor="intake-patient-phone"
                  className="block text-xs font-medium text-[#09090B] mb-1.5"
                >
                  Mobile Number (BD) <span className="text-[#B91C1C]">*</span>
                </label>
                <input
                  id="intake-patient-phone"
                  type="tel"
                  inputMode="tel"
                  value={phone}
                  onChange={(e) => {
                    setPhone(e.target.value);
                    if (phoneError) setPhoneError(null);
                  }}
                  placeholder="017XXXXXXXX"
                  className={`w-full rounded-md border bg-white px-3 py-2 text-sm text-[#09090B] placeholder:text-[#A1A1AA] tabular-nums focus:outline-none ${
                    phoneError
                      ? "border-[#B91C1C] focus:border-[#B91C1C]"
                      : "border-[#E4E4E7] focus:border-[#0F766E]"
                  }`}
                />
                {phoneError ? (
                  <p className="mt-1 text-[11px] text-[#B91C1C]">{phoneError}</p>
                ) : (
                  <p className="mt-1 text-[11px] text-[#52525B]">
                    Works on any basic feature phone — no app download required.
                  </p>
                )}
              </div>
 
              {/* Care Track Segmented Pills */}
              <div>
                <span className="block text-xs font-medium text-[#09090B] mb-1.5">
                  Care Track
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5">
                  {careTracks.map((track) => {
                    const isSelected = careTrack === track;
                    return (
                      <button
                        key={track}
                        type="button"
                        onClick={() => setCareTrack(track)}
                        aria-pressed={isSelected}
                        className={`rounded-md border px-2.5 py-2 text-xs font-medium transition-colors cursor-pointer ${
                          isSelected
                            ? "border-[#0F766E] bg-[#0F766E] text-white"
                            : "border-[#E4E4E7] bg-white text-[#52525B] hover:bg-[#FAFAFA] hover:text-[#09090B]"
                        }`}
                      >
                        {track}
                      </button>
                    );
                  })}
                </div>
              </div>
 
              {/* Next Follow-up Date + 1-Click Chips */}
              <div>
                <label
                  htmlFor="intake-followup-date"
                  className="block text-xs font-medium text-[#09090B] mb-1.5"
                >
                  Next Follow-up Date
                </label>
                <div className="relative">
                  <Calendar
                    className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#52525B]"
                    aria-hidden="true"
                  />
                  <input
                    id="intake-followup-date"
                    type="date"
                    value={nextFollowUpDate}
                    onChange={(e) => setNextFollowUpDate(e.target.value)}
                    className="w-full rounded-md border border-[#E4E4E7] bg-white py-2 pl-9 pr-3 text-sm text-[#09090B] tabular-nums focus:border-[#0F766E] focus:outline-none"
                  />
                </div>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {DATE_SHORTCUTS.map((shortcut) => {
                    const targetIso = addDaysToIsoDate(todayIso, shortcut.days);
                    const isSelected = nextFollowUpDate === targetIso;
                    return (
                      <button
                        key={shortcut.days}
                        type="button"
                        onClick={() => setNextFollowUpDate(targetIso)}
                        className={`rounded-md border px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                          isSelected
                            ? "border-[#09090B] bg-[#09090B] text-white"
                            : "border-[#E4E4E7] bg-[#FAFAFA] text-[#52525B] hover:bg-white hover:text-[#09090B]"
                        }`}
                      >
                        {shortcut.label}
                      </button>
                    );
                  })}
                </div>
              </div>
 
              {/* Past Attendance Segmented Pills */}
              <div>
                <span className="block text-xs font-medium text-[#09090B] mb-1.5">
                  Past Attendance History
                </span>
                <div className="grid grid-cols-3 gap-1.5">
                  {ATTENDANCE_OPTIONS.map((option) => {
                    const isSelected = attendanceHistory === option.id;
                    return (
                      <button
                        key={option.id}
                        type="button"
                        onClick={() => setAttendanceHistory(option.id)}
                        aria-pressed={isSelected}
                        className={`rounded-md border px-2.5 py-2 text-xs font-medium transition-colors cursor-pointer ${
                          isSelected
                            ? "border-[#09090B] bg-[#09090B] text-white"
                            : "border-[#E4E4E7] bg-white text-[#52525B] hover:bg-[#FAFAFA] hover:text-[#09090B]"
                        }`}
                      >
                        {option.label}
                      </button>
                    );
                  })}
                </div>
              </div>
 
              {/* Doctor or Test Label (Optional) */}
              <div>
                <label
                  htmlFor="intake-doctor-test"
                  className="block text-xs font-medium text-[#09090B] mb-1.5"
                >
                  {isDiagnostic
                    ? "Test Panel Label (Optional)"
                    : "Doctor Name (Optional)"}
                </label>
                <input
                  id="intake-doctor-test"
                  type="text"
                  value={doctorOrTest}
                  onChange={(e) => setDoctorOrTest(e.target.value)}
                  placeholder={
                    isDiagnostic
                      ? "e.g., HbA1c Fasting Panel"
                      : "e.g., Dr. Mahfuzur Rahman"
                  }
                  className="w-full rounded-md border border-[#E4E4E7] bg-white px-3 py-2 text-sm text-[#09090B] placeholder:text-[#A1A1AA] focus:border-[#0F766E] focus:outline-none"
                />
              </div>
 
              {/* Zero-Medical-Advice Helper Banner */}
              <div className="rounded-md border border-[#E4E4E7] bg-[#FAFAFA] px-3 py-2.5 flex items-start gap-2">
                <ShieldCheck
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#0F766E]"
                  aria-hidden="true"
                />
                <p className="text-[11px] leading-relaxed text-[#52525B]">
                  Scheduling &amp; follow-up data only — no medical records,
                  prescriptions, or medicine advice.
                </p>
              </div>
            </form>
          ) : (
            /* Tab 2: Import from Paper Notebook / CSV */
            <div className="space-y-4">
              {importedBatch ? (
                /* Fresh Import Confirmation Summary */
                <div className="space-y-4">
                  <div className="rounded-md border border-[#BBF7D0] bg-[#F0FDF4] p-3.5 space-y-1">
                    <div className="flex items-center gap-2 text-[#15803D]">
                      <CheckCircle2
                        className="h-4 w-4 shrink-0"
                        aria-hidden="true"
                      />
                      <p className="text-xs font-semibold tabular-nums">
                        {importedBatch.length} patients digitized —{" "}
                        {importedHighRiskCount} flagged High Risk
                      </p>
                    </div>
                    <p className="text-[11px] text-[#15803D]/90 pl-6">
                      Each register entry has been scored by CareLoop AI and
                      ranked for morning follow-up calls.
                    </p>
                  </div>
 
                  {isDiagnostic && (
                    <div className="rounded-md border border-[#FDE68A] bg-[#FFFBEB] px-3 py-2 text-[11px] text-[#B45309]">
                      Note: The sample notebook patients belong to{" "}
                      <span className="font-semibold">Uttara Care Clinic</span>{" "}
                      (Clinic Mode). Sign in to the Clinic account to inspect
                      them in the queue.
                    </div>
                  )}
 
                  <div className="rounded-lg border border-[#E4E4E7] bg-white overflow-hidden">
                    <div className="border-b border-[#E4E4E7] bg-[#FAFAFA] px-3.5 py-2 flex items-center justify-between text-[11px] font-medium text-[#52525B]">
                      <span>Imported Register Entries</span>
                      <span className="tabular-nums">
                        {importedBatch.length} patients
                      </span>
                    </div>
                    <ul className="divide-y divide-[#E4E4E7]">
                      {importedBatch.map((patient) => {
                        const riskStyle = getRiskVisuals(patient.riskBand);
                        return (
                          <li
                            key={patient.id}
                            className="px-3.5 py-2.5 flex items-center justify-between gap-3"
                          >
                            <div className="min-w-0">
                              <p className="text-xs font-semibold text-[#09090B] truncate">
                                {patient.name}
                              </p>
                              <p className="text-[11px] text-[#52525B] tabular-nums">
                                {patient.phone} · {patient.careTrack}
                              </p>
                            </div>
                            <span
                              className={`shrink-0 rounded border px-2 py-0.5 text-[11px] font-semibold tabular-nums ${riskStyle.badge}`}
                            >
                              {patient.dropoutScore}% {riskStyle.label}
                            </span>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
 
                  <button
                    type="button"
                    onClick={() =>
                      onOpenInQueue(
                        isDiagnostic ? undefined : importedBatch[0]?.id
                      )
                    }
                    className="w-full inline-flex items-center justify-center gap-2 rounded-md bg-[#0F766E] hover:bg-[#0D655E] px-4 py-2.5 text-xs font-medium text-white transition-colors cursor-pointer"
                  >
                    Open in Priority Call List
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              ) : hasImportedNotebook ? (
                /* Already-Imported Status Box */
                <div className="rounded-lg border border-[#E4E4E7] bg-[#FAFAFA] p-5 space-y-3.5">
                  <div className="flex items-start gap-2.5">
                    <CheckCircle2
                      className="mt-0.5 h-4 w-4 shrink-0 text-[#0F766E]"
                      aria-hidden="true"
                    />
                    <div className="space-y-1">
                      <h3 className="text-sm font-semibold text-[#09090B]">
                        Sample Clinic Notebook Already Loaded
                      </h3>
                      <p className="text-xs text-[#52525B] leading-relaxed">
                        The 4 digitized register patients (Md. Jahangir Alam,
                        Sufia Begum, Anwar Hossain, and Khaleda Akter) are
                        already active and ranked in the queue.
                      </p>
                    </div>
                  </div>
 
                  {isDiagnostic && (
                    <div className="rounded-md border border-[#FDE68A] bg-[#FFFBEB] px-3 py-2 text-[11px] text-[#B45309]">
                      These 4 sample notebook entries belong to{" "}
                      <span className="font-semibold">Uttara Care Clinic</span>{" "}
                      (Clinic Mode). Sign out and open Uttara Care Clinic to
                      work through them.
                    </div>
                  )}
 
                  <button
                    type="button"
                    onClick={() => onOpenInQueue()}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-md bg-[#0F766E] hover:bg-[#0D655E] px-4 py-2.5 text-xs font-medium text-white transition-colors cursor-pointer"
                  >
                    Open Priority Call List
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              ) : (
                /* Dashed Dropzone + Sample Import Action */
                <div className="space-y-4">
                  <div className="rounded-lg border-2 border-dashed border-[#D4D4D8] bg-[#FAFAFA] px-5 py-7 text-center space-y-3">
                    <span className="mx-auto inline-flex h-10 w-10 items-center justify-center rounded-md border border-[#E4E4E7] bg-white text-[#0F766E]">
                      <FileSpreadsheet
                        className="h-5 w-5"
                        aria-hidden="true"
                      />
                    </span>
                    <div className="space-y-1">
                      <h3 className="text-sm font-semibold text-[#09090B]">
                        Migrate Existing Paper Notebook or CSV
                      </h3>
                      <p className="text-xs text-[#52525B] max-w-sm mx-auto leading-relaxed">
                        Upload a clinic register sheet or CSV export to score
                        overdue chronic-care patients in bulk — zero manual
                        retyping required.
                      </p>
                    </div>
                    <div className="pt-1 flex flex-wrap items-center justify-center gap-2 text-[11px] text-[#52525B]">
                      <span className="rounded border border-[#E4E4E7] bg-white px-2 py-0.5">
                        Name + BD Phone
                      </span>
                      <span className="rounded border border-[#E4E4E7] bg-white px-2 py-0.5">
                        Care Track
                      </span>
                      <span className="rounded border border-[#E4E4E7] bg-white px-2 py-0.5">
                        Follow-up Date
                      </span>
                    </div>
                  </div>
 
                  <button
                    type="button"
                    onClick={handleLoadNotebook}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-md bg-[#0F766E] hover:bg-[#0D655E] px-4 py-2.5 text-xs font-medium text-white transition-colors cursor-pointer"
                  >
                    <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                    Load Sample Clinic Notebook (4 Patients)
                  </button>
 
                  {isDiagnostic && (
                    <p className="text-[11px] text-[#52525B] text-center">
                      Sample register records are tagged for{" "}
                      <span className="font-medium text-[#09090B]">
                        Uttara Care Clinic
                      </span>{" "}
                      (Clinic Mode).
                    </p>
                  )}
 
                  <div className="rounded-md border border-[#E4E4E7] bg-[#FAFAFA] px-3 py-2.5 flex items-start gap-2">
                    <ShieldCheck
                      className="mt-0.5 h-4 w-4 shrink-0 text-[#0F766E]"
                      aria-hidden="true"
                    />
                    <p className="text-[11px] leading-relaxed text-[#52525B]">
                      Imports scheduling columns only — never clinical notes,
                      diagnoses, or prescription data.
                    </p>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
 
        {/* Sticky Footer Actions */}
        {savedPatient ? (
          <div className="shrink-0 border-t border-[#E4E4E7] bg-white px-5 py-4 flex flex-col sm:flex-row gap-2">
            <button
              type="button"
              onClick={() => onOpenInQueue(savedPatient.id)}
              className="flex-1 inline-flex items-center justify-center gap-2 rounded-md bg-[#0F766E] hover:bg-[#0D655E] px-4 py-2.5 text-xs font-medium text-white transition-colors cursor-pointer"
            >
              Open in Priority Call List
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={resetQuickForm}
              className="inline-flex items-center justify-center gap-1.5 rounded-md border border-[#E4E4E7] bg-white hover:bg-[#FAFAFA] px-4 py-2.5 text-xs font-medium text-[#09090B] transition-colors cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              Add Another Patient
            </button>
          </div>
        ) : activeTab === "quick" ? (
          <div className="shrink-0 border-t border-[#E4E4E7] bg-white px-5 py-4 flex items-center gap-2">
            <button
              type="submit"
              form="quick-entry-form"
              className="flex-1 inline-flex items-center justify-center gap-2 rounded-md bg-[#0F766E] hover:bg-[#0D655E] px-4 py-2.5 text-xs font-medium text-white transition-colors cursor-pointer"
            >
              Save &amp; Schedule Reminder
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded-md border border-[#E4E4E7] bg-white hover:bg-[#FAFAFA] px-3.5 py-2.5 text-xs font-medium text-[#52525B] hover:text-[#09090B] transition-colors cursor-pointer"
            >
              Cancel
            </button>
          </div>
        ) : null}
      </div>
    </div>
  );
}
 
export function AddPatientDrawer() {
  const {
    isAddDrawerOpen,
    setIsAddDrawerOpen,
    currentUser,
    facilityMode,
    hasImportedNotebook,
    addPatient,
    importNotebookBatch,
    setSelectedPatientId,
    setActiveView,
  } = useCareLoop();
 
  if (!isAddDrawerOpen) return null;
 
  const facilityName =
    currentUser?.facilityName ??
    (facilityMode === "diagnostic"
      ? "Metro Diagnostic Center"
      : "Uttara Care Clinic");
 
  const handleOpenInQueue = (patientId?: string) => {
    if (patientId) {
      setSelectedPatientId(patientId);
    }
    setActiveView("staff");
    setIsAddDrawerOpen(false);
  };
 
  return (
    <AddPatientDrawerContent
      key={facilityMode}
      facilityMode={facilityMode}
      facilityName={facilityName}
      hasImportedNotebook={hasImportedNotebook}
      onClose={() => setIsAddDrawerOpen(false)}
      onAddPatient={addPatient}
      onImportNotebook={importNotebookBatch}
      onOpenInQueue={handleOpenInQueue}
    />
  );
}
 
 