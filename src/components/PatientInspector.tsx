"use client";

import { useState } from "react";
import {
  Calendar,
  CalendarClock,
  CheckCircle2,
  Phone,
  PhoneMissed,
  ShieldCheck,
  UserCheck,
} from "lucide-react";
import { BanglaSmsPhone } from "@/components/BanglaSmsPhone";
import { useCareLoop } from "@/context/CareLoopContext";
import type { CallOutcome, PatientRecord, RiskBand } from "@/types/patient";

function getRiskStyles(riskBand: RiskBand): {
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

interface CallOutcomeLoggerProps {
  patient: PatientRecord;
  onLogOutcome: (
    patientId: string,
    outcome: Exclude<CallOutcome, "pending">,
    staffNote?: string
  ) => void;
  onReschedule: (
    patientId: string,
    addDays: number,
    staffNote?: string
  ) => void;
}

function CallOutcomeLogger({
  patient,
  onLogOutcome,
  onReschedule,
}: CallOutcomeLoggerProps) {
  const [staffNote, setStaffNote] = useState(patient.staffNote ?? "");
  const [showRescheduleChips, setShowRescheduleChips] = useState(false);

  const handleConfirm = () => {
    setShowRescheduleChips(false);
    onLogOutcome(patient.id, "confirmed", staffNote);
  };

  const handleNoAnswer = () => {
    setShowRescheduleChips(false);
    onLogOutcome(patient.id, "no_answer", staffNote);
  };

  const handleRescheduleDays = (days: number) => {
    setShowRescheduleChips(false);
    onReschedule(patient.id, days, staffNote);
  };

  return (
    <div className="rounded-lg border border-[#E4E4E7] bg-white p-4 space-y-3.5">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-semibold text-[#09090B]">
            1-Click Call Outcome
          </h3>
          <p className="text-xs text-[#52525B]">
            Log reception follow-up result to update queue &amp; clinic ROI.
          </p>
        </div>
        {patient.callAttempts > 0 && (
          <span className="shrink-0 rounded border border-[#E4E4E7] bg-[#FAFAFA] px-2 py-0.5 text-[11px] font-medium text-[#52525B] tabular-nums">
            {patient.callAttempts}{" "}
            {patient.callAttempts === 1 ? "attempt" : "attempts"}
          </span>
        )}
      </div>

      <div>
        <label
          htmlFor={`staff-note-${patient.id}`}
          className="block text-[11px] font-medium text-[#52525B] mb-1"
        >
          Optional Scheduling Note
        </label>
        <input
          id={`staff-note-${patient.id}`}
          type="text"
          value={staffNote}
          onChange={(e) => setStaffNote(e.target.value)}
          placeholder="e.g., Daughter answered, confirmed Saturday 5 PM"
          className="w-full rounded-md border border-[#E4E4E7] bg-[#FAFAFA] px-3 py-2 text-xs text-[#09090B] placeholder:text-[#A1A1AA] focus:border-[#0F766E] focus:bg-white focus:outline-none"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
        <button
          type="button"
          onClick={handleConfirm}
          className="inline-flex items-center justify-center gap-1.5 rounded-md bg-[#0F766E] px-3 py-2 text-xs font-medium text-white hover:bg-[#115E59] transition-colors cursor-pointer"
        >
          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
          Confirmed Visit
        </button>

        <button
          type="button"
          onClick={() => setShowRescheduleChips((prev) => !prev)}
          className={`inline-flex items-center justify-center gap-1.5 rounded-md border px-3 py-2 text-xs font-medium transition-colors cursor-pointer ${
            showRescheduleChips
              ? "border-[#B45309] bg-[#FFFBEB] text-[#B45309]"
              : "border-[#FDE68A] bg-[#FFFBEB] text-[#B45309] hover:border-[#B45309]"
          }`}
        >
          <CalendarClock className="h-3.5 w-3.5" aria-hidden="true" />
          Rescheduled
        </button>

        <button
          type="button"
          onClick={handleNoAnswer}
          className="inline-flex items-center justify-center gap-1.5 rounded-md border border-[#E4E4E7] bg-white px-3 py-2 text-xs font-medium text-[#09090B] hover:bg-[#FAFAFA] transition-colors cursor-pointer"
        >
          <PhoneMissed className="h-3.5 w-3.5 text-[#52525B]" aria-hidden="true" />
          No Answer
        </button>
      </div>

      {showRescheduleChips && (
        <div className="rounded-md border border-[#FDE68A] bg-[#FFFBEB] p-3 space-y-2">
          <p className="text-[11px] font-medium text-[#B45309]">
            Select new follow-up date from today:
          </p>
          <div className="flex flex-wrap gap-2">
            {[
              { label: "+7 Days", days: 7 },
              { label: "+14 Days", days: 14 },
              { label: "+1 Month", days: 30 },
            ].map((chip) => (
              <button
                key={chip.days}
                type="button"
                onClick={() => handleRescheduleDays(chip.days)}
                className="rounded-md border border-[#FDE68A] bg-white px-2.5 py-1 text-xs font-medium text-[#B45309] hover:border-[#B45309] transition-colors cursor-pointer"
              >
                {chip.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export function PatientInspector() {
  const { selectedPatient, logCallOutcome, reschedulePatient } = useCareLoop();

  if (!selectedPatient) {
    return (
      <aside
        aria-label="Patient Inspector"
        className="rounded-lg border border-[#E4E4E7] bg-white p-8 text-center"
      >
        <UserCheck
          className="mx-auto h-8 w-8 text-[#A1A1AA]"
          aria-hidden="true"
        />
        <h3 className="mt-3 text-sm font-semibold text-[#09090B]">
          No patient selected
        </h3>
        <p className="mt-1 text-xs text-[#52525B]">
          Select a patient from the Daily Priority Call List to inspect dropout
          drivers, preview Bangla SMS, and log call outcomes.
        </p>
      </aside>
    );
  }

  const riskStyle = getRiskStyles(selectedPatient.riskBand);

  return (
    <aside aria-label="Patient Inspector" className="space-y-4">
      {/* Card 1: Explainable Dropout Risk Summary */}
      <div className="rounded-lg border border-[#E4E4E7] bg-white p-4 space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 className="text-base font-semibold text-[#09090B] truncate">
              {selectedPatient.name}
            </h2>
            <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#52525B]">
              <span className="inline-flex items-center gap-1 tabular-nums font-medium text-[#09090B]">
                <Phone className="h-3.5 w-3.5 text-[#0F766E]" aria-hidden="true" />
                {selectedPatient.phone}
              </span>
              <span className="inline-flex items-center gap-1 tabular-nums">
                <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                {selectedPatient.nextFollowUpDate}
              </span>
            </div>
          </div>

          <span
            className={`shrink-0 rounded border px-2 py-0.5 text-xs font-semibold tabular-nums ${riskStyle.badge}`}
          >
            {selectedPatient.dropoutScore}% {riskStyle.label}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="rounded border border-[#E4E4E7] bg-[#FAFAFA] px-2 py-0.5 font-medium text-[#09090B]">
            {selectedPatient.careTrack}
          </span>
          <span className="text-[#52525B]">{selectedPatient.doctorOrTest}</span>
        </div>

        {/* Flat Risk Meter */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-[#52525B]">
              Explainable AI Dropout Risk
            </span>
            <span className="font-semibold text-[#09090B] tabular-nums">
              {selectedPatient.dropoutScore} / 100
            </span>
          </div>
          <div
            className="h-2 w-full rounded-full bg-[#F4F4F5] overflow-hidden"
            role="progressbar"
            aria-valuenow={selectedPatient.dropoutScore}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Dropout risk score"
          >
            <div
              className={`h-full rounded-full transition-all ${riskStyle.bar}`}
              style={{ width: `${selectedPatient.dropoutScore}%` }}
            />
          </div>
        </div>

        {/* Bulleted Risk Reasons */}
        <div className="space-y-1.5">
          <p className="text-[11px] font-medium uppercase tracking-wide text-[#52525B]">
            Why this patient is ranked here
          </p>
          <ul className="space-y-1">
            {selectedPatient.riskReasons.map((reason) => (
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

        {/* Clinical Safety Guardrail Banner */}
        <div className="rounded-md border border-[#E4E4E7] bg-[#FAFAFA] px-3 py-2 flex items-start gap-2">
          <ShieldCheck
            className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0F766E]"
            aria-hidden="true"
          />
          <p className="text-[11px] leading-relaxed text-[#52525B]">
            CareLoop AI strictly ranks follow-up risk and drafts reminders.
            Never diagnoses or advises on medicine.
          </p>
        </div>
      </div>

      {/* Card 2: Bangla SMS Simulator Slot (Member 2 Component) */}
      <BanglaSmsPhone patient={selectedPatient} />

      {/* Card 3: 1-Click Call Outcome Logger (keyed by patient.id for clean reset) */}
      <CallOutcomeLogger
        key={selectedPatient.id}
        patient={selectedPatient}
        onLogOutcome={logCallOutcome}
        onReschedule={reschedulePatient}
      />
    </aside>
  );
}
