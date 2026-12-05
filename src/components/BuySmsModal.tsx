"use client";

import { CreditCard, ShieldCheck, X } from "lucide-react";
import { useCareLoop } from "@/context/CareLoopContext";

export interface BuySmsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface SmsBundle {
  id: string;
  name: string;
  credits: number;
  priceBdt: number;
  unitCostLabel: string;
  subtitle: string;
  popular?: boolean;
}

const SMS_BUNDLES: readonly SmsBundle[] = [
  {
    id: "starter",
    name: "Starter Pack",
    credits: 500,
    priceBdt: 250,
    unitCostLabel: "BDT 0.50 / SMS",
    subtitle: "Solo chambers",
  },
  {
    id: "clinic-growth",
    name: "Clinic Growth",
    credits: 2000,
    priceBdt: 900,
    unitCostLabel: "BDT 0.45 / SMS",
    subtitle: "Busy multi-doctor clinics",
    popular: true,
  },
  {
    id: "diagnostic-pro",
    name: "Diagnostic Pro",
    credits: 5000,
    priceBdt: 2000,
    unitCostLabel: "BDT 0.40 / SMS",
    subtitle: "High-volume labs",
  },
];

export function BuySmsModal({ isOpen, onClose }: BuySmsModalProps) {
  const { currentUser, facilityMode, smsCredits, buySmsPack } = useCareLoop();

  if (!isOpen) return null;

  const facilityName =
    currentUser?.facilityName ??
    (facilityMode === "diagnostic"
      ? "Metro Diagnostic Center"
      : "Uttara Care Clinic");

  const handleSelectBundle = (bundle: SmsBundle) => {
    buySmsPack(bundle.credits, bundle.priceBdt, bundle.name);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="buy-sms-modal-title"
    >
      <div
        className="w-full max-w-xl rounded-lg border border-[#E4E4E7] bg-white overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-[#E4E4E7] px-5 py-4">
          <div className="min-w-0">
            <h2
              id="buy-sms-modal-title"
              className="text-sm font-semibold text-[#09090B]"
            >
              Buy Bangla SMS Credits
            </h2>
            <p className="mt-0.5 text-xs text-[#52525B] truncate">
              {facilityName} · Feature-phone UTF-8 Bangla delivery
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
              aria-label="Close Buy SMS Credits modal"
              className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-transparent text-[#52525B] hover:border-[#E4E4E7] hover:bg-[#FAFAFA] hover:text-[#09090B] cursor-pointer"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* 3 Flat BDT SMS Bundle Cards */}
        <div className="p-5 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {SMS_BUNDLES.map((bundle) => (
              <div
                key={bundle.id}
                className={`rounded-lg border p-4 flex flex-col justify-between gap-4 ${
                  bundle.popular
                    ? "border-[#0F766E] bg-[#F0FDFA]/40"
                    : "border-[#E4E4E7] bg-white"
                }`}
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-1.5">
                    <h3 className="text-xs font-semibold text-[#09090B]">
                      {bundle.name}
                    </h3>
                    {bundle.popular && (
                      <span className="shrink-0 rounded bg-[#0F766E] px-1.5 py-0.5 text-[10px] font-medium text-white">
                        Most Popular
                      </span>
                    )}
                  </div>

                  <div>
                    <p className="text-xl font-semibold tracking-tight text-[#09090B] tabular-nums">
                      {bundle.credits.toLocaleString()} SMS
                    </p>
                    <p className="mt-0.5 text-sm font-semibold text-[#0F766E] tabular-nums">
                      BDT {bundle.priceBdt.toLocaleString()}
                    </p>
                  </div>

                  <div className="space-y-0.5 text-[11px] text-[#52525B]">
                    <p className="tabular-nums">{bundle.unitCostLabel}</p>
                    <p className="text-[#71717A]">{bundle.subtitle}</p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleSelectBundle(bundle)}
                  className={`w-full inline-flex items-center justify-center gap-1.5 rounded-md px-3 py-2 text-xs font-medium transition-colors cursor-pointer ${
                    bundle.popular
                      ? "bg-[#0F766E] text-white hover:bg-[#115E59]"
                      : "border border-[#E4E4E7] bg-white text-[#09090B] hover:bg-[#FAFAFA]"
                  }`}
                >
                  <CreditCard className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Add Credits</span>
                </button>
              </div>
            ))}
          </div>

          {/* Next-Phase Payment Note */}
          <p className="flex items-start gap-1.5 rounded-md border border-[#E4E4E7] bg-[#FAFAFA] px-3 py-2 text-[11px] leading-relaxed text-[#52525B]">
            <ShieldCheck
              className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0F766E]"
              aria-hidden="true"
            />
            <span>
              Demo top-up only — bKash, Nagad, and SSLCommerz billing will be
              connected in the next phase. Patients always pay BDT 0.
            </span>
          </p>
        </div>
      </div>
    </div>
  );
}
