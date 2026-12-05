"use client";

import {
  BatteryFull,
  CheckCircle2,
  Clock,
  Send,
  ShieldCheck,
  Signal,
  Smartphone,
} from "lucide-react";
import { useCareLoop } from "@/context/CareLoopContext";
import { formatDateBangla, generateBanglaSms } from "@/lib/smsTemplates";
import type { PatientRecord, SmsTone } from "@/types/patient";

export interface BanglaSmsPhoneProps {
  patient: PatientRecord;
}

const TONE_OPTIONS: readonly {
  id: SmsTone;
  labelEn: string;
  labelBn: string;
}[] = [
  { id: "friendly", labelEn: "Friendly", labelBn: "বিনয়ী" },
  { id: "urgent", labelEn: "Urgent", labelBn: "জরুরি" },
  { id: "lab", labelEn: "Lab Test", labelBn: "ল্যাব টেস্ট" },
];

export function BanglaSmsPhone({ patient }: BanglaSmsPhoneProps) {
  const { sendSmsReminder, updateSmsTone } = useCareLoop();

  const senderId =
    patient.facilityMode === "diagnostic" ? "METRO LAB" : "UTTARA CLINIC";
  const smsText = generateBanglaSms(patient, patient.smsTone);
  const banglaDate = formatDateBangla(patient.nextFollowUpDate);
  const charCount = smsText.length;

  return (
    <div className="rounded-lg border border-[#E4E4E7] bg-white p-3.5 space-y-2.5">
      {/* Compact Card Header */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2 min-w-0">
          <h3 className="text-xs font-semibold text-[#09090B]">
            Feature-Phone Bangla SMS
          </h3>
          <span className="inline-flex items-center gap-1 rounded border border-[#E4E4E7] bg-[#FAFAFA] px-1.5 py-0.5 text-[10px] font-medium text-[#52525B]">
            <Smartphone className="h-2.5 w-2.5" aria-hidden="true" />
            No smartphone needed
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {patient.smsSent && patient.lastSmsTimestamp && (
            <span className="hidden sm:inline text-[11px] text-[#71717A] tabular-nums">
              {patient.lastSmsTimestamp}
            </span>
          )}
          {patient.smsSent ? (
            <span className="inline-flex items-center gap-1 rounded border border-[#BBF7D0] bg-[#F0FDF4] px-1.5 py-0.5 text-[11px] font-medium text-[#15803D]">
              <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
              SMS Sent
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 rounded border border-[#E4E4E7] bg-[#FAFAFA] px-1.5 py-0.5 text-[11px] font-medium text-[#52525B]">
              <Clock className="h-3 w-3" aria-hidden="true" />
              48h Prior
            </span>
          )}
        </div>
      </div>

      {/* Streamlined Tone Switcher Pills */}
      <div
        role="group"
        aria-label="SMS message tone"
        className="grid grid-cols-3 gap-1.5"
      >
        {TONE_OPTIONS.map((option) => {
          const isActive = patient.smsTone === option.id;
          return (
            <button
              key={option.id}
              type="button"
              onClick={() => updateSmsTone(patient.id, option.id)}
              aria-pressed={isActive}
              className={`rounded-md border px-2 py-1 text-center text-[11px] font-medium transition-colors cursor-pointer ${
                isActive
                  ? "border-[#09090B] bg-[#09090B] text-white"
                  : "border-[#E4E4E7] bg-white text-[#52525B] hover:bg-[#FAFAFA] hover:text-[#09090B]"
              }`}
            >
              <span>{option.labelEn}</span>
              <span className="mx-1 opacity-60">·</span>
              <span className="font-bangla">{option.labelBn}</span>
            </button>
          );
        })}
      </div>

      {/* Compact Monochrome Feature-Phone Bezel */}
      <div className="rounded-lg border border-[#D4D4D8] bg-[#F4F4F5] p-2">
        <div className="rounded-md border border-[#D4D4D8] bg-[#F8FAFC] overflow-hidden">
          {/* Basic Phone Top Status Bar */}
          <div className="bg-[#09090B] px-2.5 py-1 text-white flex items-center justify-between text-[10px]">
            <div className="flex items-center gap-1.5">
              <Signal className="h-3 w-3" aria-hidden="true" />
              <span className="font-mono tracking-wide">GP / ROBI</span>
            </div>
            <span className="font-mono tabular-nums">09:00 AM</span>
            <BatteryFull className="h-3.5 w-3.5" aria-hidden="true" />
          </div>

          {/* SMS Header Row */}
          <div className="border-b border-[#E4E4E7] bg-white px-2.5 py-1.5 flex items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 min-w-0">
              <span className="font-mono text-[11px] font-semibold tracking-wider text-[#09090B]">
                {senderId}
              </span>
              <span className="text-[11px] text-[#52525B] tabular-nums">
                To: {patient.phone}
              </span>
            </div>
            <span className="shrink-0 rounded border border-[#E4E4E7] bg-[#FAFAFA] px-1.5 py-0.5 text-[11px] font-medium text-[#09090B] font-bangla">
              {banglaDate}
            </span>
          </div>

          {/* Live Bangla SMS Message Viewport */}
          <div className="p-2.5 space-y-1.5">
            <div className="rounded-md border border-[#E4E4E7] bg-white px-2.5 py-2">
              <p className="font-bangla text-[14px] leading-relaxed text-[#09090B]">
                {smsText}
              </p>
            </div>

            <div className="flex items-center justify-between text-[11px] text-[#52525B] tabular-nums px-0.5">
              <span>Bangla Unicode SMS · {charCount} chars</span>
              <span className="font-medium text-[#0F766E]">
                Free for patient
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Action Bar & Clean Compliance Micro-Footer */}
      <div className="space-y-1.5">
        <button
          type="button"
          onClick={() => sendSmsReminder(patient.id)}
          className="w-full inline-flex items-center justify-center gap-2 rounded-md bg-[#0F766E] hover:bg-[#115E59] px-3.5 py-2 text-xs font-medium text-white transition-colors cursor-pointer"
        >
          <Send className="h-3.5 w-3.5" aria-hidden="true" />
          {patient.smsSent
            ? "Resend Bangla SMS Reminder"
            : "Send Bangla SMS Reminder"}
        </button>

        <p className="flex items-center justify-center gap-1.5 text-center text-[11px] text-[#71717A]">
          <ShieldCheck
            className="h-3.5 w-3.5 shrink-0 text-[#0F766E]"
            aria-hidden="true"
          />
          <span>
            Scheduling reminder only — works on any basic phone, no medical
            advice.
          </span>
        </p>
      </div>
    </div>
  );
}
