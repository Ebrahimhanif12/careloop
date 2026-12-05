"use client";

import { useState } from "react";
import {
  CalendarClock,
  CheckCircle2,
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

interface CallOutcomeSectionProps {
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

function CallOutcomeSection({
  patient,
  onLogOutcome,
  onReschedule,
}: CallOutcomeSectionProps) {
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
    <div className="border-t border-[#E4E4E7] pt-3 space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-xs font-semibold text-[#09090B]">
          Log Call Outcome
        </h3>
        <span className="text-[11px] text-[#71717A]">
          Updates priority queue &amp; ROI live
        </span>
      </div>

      <input
        id={`staff-note-${patient.id}`}
        type="text"
        value={staffNote}
        onChange={(e) => setStaffNote(e.target.value)}
        placeholder="Optional note (e.g., Confirmed for Saturday 5 PM)"
        aria-label="Optional scheduling note"
        className="w-full rounded-md border border-[#E4E4E7] bg-[#FAFAFA] px-2.5 py-1.5 text-xs text-[#09090B] placeholder:text-[#A1A1AA] focus:border-[#0F766E] focus:bg-white focus:outline-none"
      />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
        <button
          type="button"
          onClick={handleConfirm}
          className="inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-md bg-[#0F766E] px-2.5 py-2 text-xs font-medium text-white hover:bg-[#115E59] transition-colors cursor-pointer"
        >
          <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>Confirmed Visit</span>
        </button>

        <button
          type="button"
          onClick={() => setShowRescheduleChips((prev) => !prev)}
          aria-expanded={showRescheduleChips}
          className={`inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-md border px-2.5 py-2 text-xs font-medium transition-colors cursor-pointer ${
            showRescheduleChips
              ? "border-[#B45309] bg-[#FFFBEB] text-[#B45309]"
              : "border-[#FDE68A] bg-[#FFFBEB] text-[#B45309] hover:border-[#B45309]"
          }`}
        >
          <CalendarClock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>Rescheduled</span>
        </button>

        <button
          type="button"
          onClick={handleNoAnswer}
          className="inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-md border border-[#E4E4E7] bg-white px-2.5 py-2 text-xs font-medium text-[#09090B] hover:bg-[#FAFAFA] transition-colors cursor-pointer"
        >
          <PhoneMissed
            className="h-3.5 w-3.5 shrink-0 text-[#52525B]"
            aria-hidden="true"
          />
          <span>No Answer</span>
          {patient.callAttempts > 0 && (
            <span className="rounded bg-[#F4F4F5] px-1.5 py-0.5 text-[10px] font-semibold leading-none text-[#52525B] tabular-nums">
              {patient.callAttempts}
            </span>
          )}
        </button>
      </div>

      {showRescheduleChips && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-[#FDE68A] bg-[#FFFBEB] px-2.5 py-2">
          <span className="text-[11px] font-medium text-[#B45309]">
            Reschedule from today:
          </span>
          <div className="flex items-center gap-1.5">
            {[
              { label: "+7d", days: 7 },
              { label: "+14d", days: 14 },
              { label: "+1m", days: 30 },
            ].map((chip) => (
              <button
                key={chip.days}
                type="button"
                onClick={() => handleRescheduleDays(chip.days)}
                className="rounded border border-[#FDE68A] bg-white px-2 py-0.5 text-xs font-medium text-[#B45309] hover:border-[#B45309] transition-colors cursor-pointer tabular-nums"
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
        className="lg:sticky lg:top-20 rounded-lg border border-[#E4E4E7] bg-white p-8 text-center"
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
          drivers, log call outcomes, and preview Bangla SMS.
        </p>
      </aside>
    );
  }

  const riskStyle = getRiskStyles(selectedPatient.riskBand);

  return (
    <aside aria-label="Patient Inspector" className="lg:sticky lg:top-20 space-y-3">
      {/* Card 1: Unified Patient Summary + Quick Call Actions */}
      <div className="rounded-lg border border-[#E4E4E7] bg-white p-4 space-y-3">
        {/* Patient Header + Inline Metadata */}
        <div>
          <div className="flex items-start justify-between gap-3">
            <h2 className="text-base font-semibold text-[#09090B] truncate">
              {selectedPatient.name}
            </h2>
            <span
              className={`shrink-0 rounded border px-2 py-0.5 text-xs font-semibold tabular-nums ${riskStyle.badge}`}
            >
              {selectedPatient.dropoutScore}% {riskStyle.label}
            </span>
          </div>

          <div className="mt-1 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs text-[#52525B]">
            <span className="font-medium text-[#09090B] tabular-nums">
              {selectedPatient.phone}
            </span>
            <span className="text-[#D4D4D8]" aria-hidden="true">
              ·
            </span>
            <span>{selectedPatient.careTrack}</span>
            <span className="text-[#D4D4D8]" aria-hidden="true">
              ·
            </span>
            <span>{selectedPatient.doctorOrTest}</span>
            <span className="text-[#D4D4D8]" aria-hidden="true">
              ·
            </span>
            <span className="tabular-nums">
              {selectedPatient.nextFollowUpDate}
            </span>
          </div>
        </div>

        {/* Compact Risk Progress Bar */}
        <div
          className="h-1.5 w-full rounded-full bg-[#F4F4F5] overflow-hidden"
          role="progressbar"
          aria-valuenow={selectedPatient.dropoutScore}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Explainable AI dropout risk score"
        >
          <div
            className={`h-full rounded-full transition-all ${riskStyle.bar}`}
            style={{ width: `${selectedPatient.dropoutScore}%` }}
          />
        </div>

        {/* Inline Compact Risk-Reason Tags */}
        <div className="flex flex-wrap gap-1.5">
          {selectedPatient.riskReasons.map((reason) => (
            <span
              key={reason}
              className="rounded border border-[#E4E4E7] bg-[#FAFAFA] px-2 py-0.5 text-[11px] text-[#52525B]"
            >
              {reason}
            </span>
          ))}
        </div>

        {/* Subtle Safety Micro-Line */}
        <p className="flex items-center gap-1.5 text-[11px] text-[#71717A]">
          <ShieldCheck
            className="h-3.5 w-3.5 shrink-0 text-[#0F766E]"
            aria-hidden="true"
          />
          <span>
            Scheduling &amp; reminder support only — no diagnosis or medicine
            advice.
          </span>
        </p>

        {/* Keyed Call Outcome Logger (resets cleanly on patient change without useEffect) */}
        <CallOutcomeSection
          key={selectedPatient.id}
          patient={selectedPatient}
          onLogOutcome={logCallOutcome}
          onReschedule={reschedulePatient}
        />
      </div>

      {/* Card 2: Feature-Phone Bangla SMS Preview */}
      <BanglaSmsPhone patient={selectedPatient} />
    </aside>
  );
}
