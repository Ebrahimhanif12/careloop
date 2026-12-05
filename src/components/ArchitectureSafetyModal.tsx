
"use client";

import {
  ArrowRight,
  Cpu,
  HardDrive,
  Layers,
  ShieldCheck,
  X,
} from "lucide-react";
import { useCareLoop } from "@/context/CareLoopContext";

const CURRENT_PROTOTYPE_ITEMS = [
  {
    title: "Frontend Prototype",
    icon: Layers,
    details:
      "Built with Next.js App Router, TypeScript, and Tailwind CSS to demonstrate clinic and diagnostic follow-up workflows.",
  },
  {
    title: "Local Browser Storage",
    icon: HardDrive,
    details:
      "Uses localStorage with demo accounts and sample data so the prototype runs smoothly in the browser without requiring a live backend or login service.",
  },
  {
    title: "Rule-Based Scoring & SMS",
    icon: Cpu,
    details:
      "Calculates follow-up risk scores using deterministic rules from visit and reminder activity, and previews Bangla SMS templates locally.",
  },
] as const;

export function ArchitectureSafetyModal() {
  const { isArchModalOpen, setIsArchModalOpen } = useCareLoop();

  if (!isArchModalOpen) return null;

  const handleClose = () => setIsArchModalOpen(false);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="CareLoop Architecture and Clinical Safety"
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
    >
      {/* Backdrop */}
      <div
        aria-hidden="true"
        onClick={handleClose}
        className="fixed inset-0 bg-black/40"
      />

      {/* Flat Modal Card */}
      <div className="relative z-10 flex max-h-[88vh] w-full max-w-2xl flex-col overflow-hidden rounded-lg border border-[#E4E4E7] bg-white">
        {/* Modal Header */}
        <div className="flex shrink-0 items-start justify-between gap-3 border-b border-[#E4E4E7] px-5 py-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <ShieldCheck
                className="h-4 w-4 shrink-0 text-[#0F766E]"
                aria-hidden="true"
              />
              <h2 className="text-base font-semibold text-[#09090B]">
                CareLoop Architecture &amp; Clinical Safety
              </h2>
            </div>
            <p className="mt-0.5 text-xs text-[#52525B]">
              Frontend prototype overview by Team Continuum
            </p>
          </div>

          <button
            type="button"
            onClick={handleClose}
            aria-label="Close architecture modal"
            className="cursor-pointer rounded-md border border-[#E4E4E7] bg-white p-1.5 text-[#52525B] transition-colors hover:bg-[#FAFAFA] hover:text-[#09090B]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 space-y-5 overflow-y-auto px-5 py-5">
          {/* Clinical Safety Boundary */}
          <section
            aria-label="Clinical Safety Boundary"
            className="space-y-1.5 rounded-lg border border-[#BBF7D0] bg-[#F0FDF4] p-4"
          >
            <div className="flex items-center gap-2">
              <ShieldCheck
                className="h-4 w-4 shrink-0 text-[#15803D]"
                aria-hidden="true"
              />
              <h3 className="text-xs font-semibold uppercase tracking-wide text-[#15803D]">
                Clinical Safety Boundary
              </h3>
            </div>
            <p className="text-xs leading-relaxed text-[#09090B]">
              CareLoop only helps staff track follow-up schedules and draft
              reminder messages. It does not diagnose conditions, prescribe
              treatments, or give medical or medicine advice, and patient data
              records exclude diagnosis, prescription, or dosage fields.
            </p>
          </section>

          {/* How This Prototype Works */}
          <section aria-label="How This Prototype Works" className="space-y-2.5">
            <h3 className="text-xs font-semibold uppercase tracking-wide text-[#52525B]">
              How This Prototype Works
            </h3>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              {CURRENT_PROTOTYPE_ITEMS.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className="space-y-1.5 rounded-md border border-[#E4E4E7] bg-[#FAFAFA] p-3.5"
                  >
                    <div className="flex items-center gap-2">
                      <Icon
                        className="h-3.5 w-3.5 shrink-0 text-[#0F766E]"
                        aria-hidden="true"
                      />
                      <h4 className="text-xs font-semibold text-[#09090B]">
                        {item.title}
                      </h4>
                    </div>
                    <p className="text-[11px] leading-relaxed text-[#52525B]">
                      {item.details}
                    </p>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Next Phase */}
          <section
            aria-label="Next Phase"
            className="space-y-1.5 rounded-md border border-[#E4E4E7] bg-white p-4"
          >
            <div className="flex items-center gap-2">
              <ArrowRight
                className="h-3.5 w-3.5 shrink-0 text-[#0F766E]"
                aria-hidden="true"
              />
              <h3 className="text-xs font-semibold text-[#09090B]">
                Next Phase
              </h3>
            </div>
            <p className="text-xs leading-relaxed text-[#52525B]">
  In the next phase, we plan to connect a hosted PostgreSQL database with
  Prisma, add real authentication and role-based facility access controls,
  upgrade dropout risk scoring with a live AI/ML model trained on real
  attendance patterns, enable automated Bangla SMS delivery with self-serve SMS
  credit purchases (bKash, Nagad, and SSLCommerz), and add partner pharmacy
  integration for scheduled refill reminders.
</p>
              
          </section>
        </div>

        {/* Modal Footer */}
        <div className="flex shrink-0 flex-col justify-between gap-2.5 border-t border-[#E4E4E7] bg-[#FAFAFA] px-5 py-3.5 sm:flex-row sm:items-center">
          
          <button
            type="button"
            onClick={handleClose}
            className="cursor-pointer self-end rounded-md border border-[#E4E4E7] bg-white px-4 py-1.5 text-xs font-medium text-[#09090B] transition-colors hover:bg-[#F4F4F5] sm:self-auto"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}