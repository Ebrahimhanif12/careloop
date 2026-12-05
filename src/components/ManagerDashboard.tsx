"use client";

import { BarChart3 } from "lucide-react";
import { useCareLoop } from "@/context/CareLoopContext";

export function ManagerDashboard() {
  const { currentUser, filteredFacilityPatients } = useCareLoop();

  return (
    <main className="max-w-7xl mx-auto w-full px-4 sm:px-6 py-6">
      <div className="rounded-lg border border-[#E4E4E7] bg-white p-6">
        <div className="flex items-center gap-2 text-[#0F766E]">
          <BarChart3 className="h-4 w-4" aria-hidden="true" />
          <span className="text-xs font-semibold uppercase tracking-wide">
            Manager Dashboard — Step 4 Placeholder
          </span>
        </div>
        <h1 className="mt-2 text-lg font-semibold text-[#09090B]">
          {currentUser?.facilityName ?? "Facility"} Retention &amp; ROI Overview
        </h1>
        <p className="mt-1 text-xs text-[#52525B] tabular-nums">
          Tracking {filteredFacilityPatients.length} active follow-up records.
          Live KPI cards, BDT payback calculator, retention charts, and
          recovered visits ledger will be wired in Step 4.
        </p>
      </div>
    </main>
  );
}
