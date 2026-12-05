"use client";

import { useMemo, useState } from "react";
import { AlertCircle, Check, Info, Send, X } from "lucide-react";
import { useCareLoop, type BulkSmsTarget } from "@/context/CareLoopContext";
import { generateBanglaSms } from "@/lib/smsTemplates";
import type {
  FacilityMode,
  PatientRecord,
  RiskBand,
  SmsTone,
} from "@/types/patient";

export interface BulkSmsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const RISK_OPTIONS: readonly {
  band: RiskBand;
  label: string;
  activeClass: string;
}[] = [
  {
    band: "high",
    label: "High Risk",
    activeClass: "border-[#FECACA] bg-[#FEF2F2] text-[#B91C1C]",
  },
  {
    band: "medium",
    label: "Medium Risk",
    activeClass: "border-[#FDE68A] bg-[#FFFBEB] text-[#B45309]",
  },
  {
    band: "low",
    label: "Low Risk",
    activeClass: "border-[#BBF7D0] bg-[#F0FDF4] text-[#15803D]",
  },
];

function detectAutoTone(
  patient: PatientRecord,
  facilityMode: FacilityMode
): SmsTone {
  if (patient.riskBand === "high") return "urgent";
  if (facilityMode === "diagnostic") return "lab";
  return "friendly";
}

function getToneDisplay(tone: SmsTone): { en: string; bn: string } {
  if (tone === "urgent") return { en: "Urgent", bn: "জরুরি" };
  if (tone === "lab") return { en: "Lab Test", bn: "ল্যাব টেস্ট" };
  return { en: "Friendly", bn: "বিনয়ী" };
}

function BulkSmsDialog({ onClose }: { onClose: () => void }) {
  const {
    currentUser,
    filteredFacilityPatients,
    facilityMode,
    smsCredits,
    sendBulkSms,
  } = useCareLoop();

  const [selectedBands, setSelectedBands] = useState<Record<RiskBand, boolean>>({
    high: true,
    medium: true,
    low: false,
  });
  const [skipAlreadySent, setSkipAlreadySent] = useState(true);

  const facilityName =
    currentUser?.facilityName ??
    (facilityMode === "diagnostic"
      ? "Metro Diagnostic Center"
      : "Uttara Care Clinic");

  const unconfirmedPatients = useMemo(
    () =>
      filteredFacilityPatients.filter(
        (patient) => patient.callOutcome !== "confirmed"
      ),
    [filteredFacilityPatients]
  );

  const bandCounts = useMemo(() => {
    const counts: Record<RiskBand, number> = { high: 0, medium: 0, low: 0 };
    for (const patient of unconfirmedPatients) {
      if (skipAlreadySent && patient.smsSent) continue;
      counts[patient.riskBand] += 1;
    }
    return counts;
  }, [unconfirmedPatients, skipAlreadySent]);

  const skippedCount = useMemo(() => {
    let count = 0;
    for (const patient of unconfirmedPatients) {
      if (selectedBands[patient.riskBand] && patient.smsSent) {
        count += 1;
      }
    }
    return count;
  }, [unconfirmedPatients, selectedBands]);

  const eligibleItems = useMemo(() => {
    return unconfirmedPatients
      .filter((patient) => {
        if (!selectedBands[patient.riskBand]) return false;
        if (skipAlreadySent && patient.smsSent) return false;
        return true;
      })
      .map((patient) => ({
        patient,
        tone: detectAutoTone(patient, facilityMode),
      }));
  }, [unconfirmedPatients, selectedBands, skipAlreadySent, facilityMode]);

  const toneBreakdownLabel = useMemo(() => {
    if (eligibleItems.length === 0) return "None selected";
    let urgent = 0;
    let friendly = 0;
    let lab = 0;
    for (const item of eligibleItems) {
      if (item.tone === "urgent") urgent += 1;
      else if (item.tone === "lab") lab += 1;
      else friendly += 1;
    }
    const parts: string[] = [];
    if (urgent > 0) parts.push(`${urgent} Urgent`);
    if (friendly > 0) parts.push(`${friendly} Friendly`);
    if (lab > 0) parts.push(`${lab} Lab Test`);
    return parts.join(" · ");
  }, [eligibleItems]);

  const count = eligibleItems.length;
  const hasInsufficientCredits = count > smsCredits;
  const remainingCredits = smsCredits - count;
  const sampleItem = eligibleItems[0] ?? null;

  const toggleBand = (band: RiskBand) => {
    setSelectedBands((prev) => ({ ...prev, [band]: !prev[band] }));
  };

  const handleDispatch = () => {
    if (count === 0 || hasInsufficientCredits) return;
    const targets: BulkSmsTarget[] = eligibleItems.map(({ patient, tone }) => ({
      patientId: patient.id,
      tone,
    }));
    const ok = sendBulkSms(targets);
    if (ok) {
      onClose();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="bulk-sms-modal-title"
    >
      <div
        className="w-full max-w-lg rounded-lg border border-[#E4E4E7] bg-white overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-[#E4E4E7] px-5 py-4">
          <div className="min-w-0">
            <h2
              id="bulk-sms-modal-title"
              className="text-sm font-semibold text-[#09090B]"
            >
              Send Bulk Bangla SMS
            </h2>
            <p className="mt-0.5 text-xs text-[#52525B] truncate">
              {facilityName} · Unconfirmed patients only
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span
              className={`rounded border px-2 py-0.5 text-[11px] font-medium tabular-nums ${
                smsCredits < 20
                  ? "border-[#FDE68A] bg-[#FFFBEB] text-[#B45309]"
                  : "border-[#E4E4E7] bg-[#FAFAFA] text-[#09090B]"
              }`}
            >
              {smsCredits.toLocaleString()} credits
            </span>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Bulk SMS modal"
              className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-transparent text-[#52525B] hover:border-[#E4E4E7] hover:bg-[#FAFAFA] hover:text-[#09090B] cursor-pointer"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="p-5 space-y-4">
          {/* Risk Band Audience Selector */}
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-[#09090B]">
                Select Risk Groups
              </span>
              <span className="text-[11px] text-[#52525B] tabular-nums">
                {count} eligible {count === 1 ? "patient" : "patients"}
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2">
              {RISK_OPTIONS.map((option) => {
                const isChecked = selectedBands[option.band];
                return (
                  <button
                    key={option.band}
                    type="button"
                    role="checkbox"
                    aria-checked={isChecked}
                    onClick={() => toggleBand(option.band)}
                    className={`flex items-center justify-between gap-1.5 rounded-md border px-2.5 py-2 text-xs font-medium transition-colors cursor-pointer ${
                      isChecked
                        ? option.activeClass
                        : "border-[#E4E4E7] bg-white text-[#52525B] hover:bg-[#FAFAFA]"
                    }`}
                  >
                    <span className="flex items-center gap-1.5 min-w-0">
                      <span
                        className={`inline-flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded border ${
                          isChecked
                            ? "border-current bg-white/80"
                            : "border-[#D4D4D8] bg-white"
                        }`}
                      >
                        {isChecked && (
                          <Check className="h-2.5 w-2.5" aria-hidden="true" />
                        )}
                      </span>
                      <span className="truncate">{option.label}</span>
                    </span>
                    <span className="shrink-0 text-[11px] font-semibold tabular-nums">
                      {bandCounts[option.band]}
                    </span>
                  </button>
                );
              })}
            </div>

            <label className="flex items-center gap-2 pt-1 text-xs text-[#52525B] cursor-pointer select-none">
              <input
                type="checkbox"
                checked={skipAlreadySent}
                onChange={(e) => setSkipAlreadySent(e.target.checked)}
                className="h-3.5 w-3.5 rounded border-[#D4D4D8] accent-[#0F766E] cursor-pointer"
              />
              <span>
                Skip patients already sent an SMS
                {skippedCount > 0 && (
                  <span className="ml-1 text-[#71717A] tabular-nums">
                    ({skippedCount} skipped)
                  </span>
                )}
              </span>
            </label>
          </div>

          {/* Auto-Detected Tone Breakdown & Credit Impact Strip */}
          <div className="rounded-md border border-[#E4E4E7] bg-[#FAFAFA] px-3 py-2.5 space-y-1">
            <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-xs">
              <span className="text-[#52525B]">
                Auto-detected tones:{" "}
                <span className="font-medium text-[#09090B] tabular-nums">
                  {toneBreakdownLabel}
                </span>
              </span>
            </div>

            <div className="flex items-center gap-1.5 text-xs tabular-nums">
              {hasInsufficientCredits ? (
                <>
                  <AlertCircle
                    className="h-3.5 w-3.5 shrink-0 text-[#B91C1C]"
                    aria-hidden="true"
                  />
                  <span className="font-medium text-[#B91C1C]">
                    Uses {count} {count === 1 ? "credit" : "credits"} ·
                    Insufficient credits ({smsCredits.toLocaleString()}{" "}
                    available)
                  </span>
                </>
              ) : (
                <span className="text-[#52525B]">
                  Uses{" "}
                  <span className="font-semibold text-[#09090B]">{count}</span>{" "}
                  {count === 1 ? "credit" : "credits"} ·{" "}
                  <span className="font-medium text-[#0F766E]">
                    {remainingCredits.toLocaleString()} remaining
                  </span>
                </span>
              )}
            </div>
          </div>

          {/* Live Sample Bangla SMS Preview */}
          {sampleItem ? (
            <div className="rounded-md border border-[#E4E4E7] bg-white p-3 space-y-2">
              <div className="flex items-center justify-between gap-2 text-[11px]">
                <span className="font-medium text-[#52525B] truncate">
                  Sample preview:{" "}
                  <span className="text-[#09090B]">
                    {sampleItem.patient.name}
                  </span>
                </span>
                <span className="shrink-0 rounded border border-[#E4E4E7] bg-[#FAFAFA] px-1.5 py-0.5 font-medium text-[#09090B]">
                  {getToneDisplay(sampleItem.tone).en} ·{" "}
                  <span className="font-bangla">
                    {getToneDisplay(sampleItem.tone).bn}
                  </span>
                </span>
              </div>

              <p className="font-bangla text-[13.5px] leading-relaxed text-[#09090B] rounded border border-[#E4E4E7] bg-[#FAFAFA] px-2.5 py-2">
                {generateBanglaSms(sampleItem.patient, sampleItem.tone)}
              </p>
            </div>
          ) : (
            <div className="rounded-md border border-dashed border-[#E4E4E7] bg-[#FAFAFA] px-4 py-5 text-center text-xs text-[#52525B]">
              No eligible unconfirmed patients match your current selection.
              Toggle another risk group or uncheck &ldquo;Skip patients already
              sent an SMS&rdquo;.
            </div>
          )}

          {/* Prototype Note */}
          <p className="flex items-start gap-1.5 text-[11px] leading-snug text-[#71717A]">
            <Info
              className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0F766E]"
              aria-hidden="true"
            />
            <span>
              Prototype mode: updates queue &amp; credits locally. Live BD
              Bangla SMS gateway integration is planned for the next phase.
            </span>
          </p>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-2 border-t border-[#E4E4E7] bg-[#FAFAFA] px-5 py-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-md border border-[#E4E4E7] bg-white px-3 py-1.5 text-xs font-medium text-[#09090B] hover:bg-[#F4F4F5] transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={count === 0 || hasInsufficientCredits}
            onClick={handleDispatch}
            className="inline-flex items-center gap-1.5 rounded-md bg-[#0F766E] px-3.5 py-1.5 text-xs font-medium text-white hover:bg-[#115E59] transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed tabular-nums"
          >
            <Send className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Send {count} Bangla SMS</span>
          </button>
        </div>
      </div>
    </div>
  );
}

export function BulkSmsModal({ isOpen, onClose }: BulkSmsModalProps) {
  if (!isOpen) return null;
  return <BulkSmsDialog onClose={onClose} />;
}
