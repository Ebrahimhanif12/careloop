"use client";

import { useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowLeft,
  Banknote,
  MessageSquare,
  PhoneOff,
  Users,
} from "lucide-react";
import { BuySmsModal } from "@/components/BuySmsModal";
import { RecoveredVisitsTable } from "@/components/RecoveredVisitsTable";
import { RetentionCharts } from "@/components/RetentionCharts";
import { RoiCalculator } from "@/components/RoiCalculator";
import { useCareLoop } from "@/context/CareLoopContext";

function formatNumber(value: number): string {
  return String(Math.round(value)).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

export function ManagerDashboard() {
  const {
    currentUser,
    filteredFacilityPatients,
    facilityMode,
    avgFeeBdt,
    monthlyPlanBdt,
    smsCredits,
    staffCallsSaved,
    setActiveView,
  } = useCareLoop();

  const [isBuySmsOpen, setIsBuySmsOpen] = useState(false);

  const isDiagnostic = facilityMode === "diagnostic";
  const isLowCredits = smsCredits < 20;
  const facilityName =
    currentUser?.facilityName ??
    (isDiagnostic ? "Metro Diagnostic Center" : "Uttara Care Clinic");

  const metrics = useMemo(() => {
    const baselineReturned = isDiagnostic ? 12 : 18;

    let liveConfirmedCount = 0;
    let atRiskCount = 0;
    let overdueActiveCount = 0;
    let lowRiskPendingCount = 0;

    for (const patient of filteredFacilityPatients) {
      if (patient.callOutcome === "confirmed") {
        liveConfirmedCount += 1;
      } else {
        if (patient.daysOverdue > 0) overdueActiveCount += 1;
        if (patient.riskBand === "high" || patient.daysOverdue > 0) {
          atRiskCount += 1;
        }
        if (patient.riskBand === "low") {
          lowRiskPendingCount += 1;
        }
      }
    }

    const totalReturnedThisMonth = baselineReturned + liveConfirmedCount;
    const callsSaved = staffCallsSaved + lowRiskPendingCount;
    const hoursSaved = ((callsSaved * 5) / 60).toFixed(1);
    const extraEarnedBdt = totalReturnedThisMonth * avgFeeBdt;
    const planCoverageMultiple =
      monthlyPlanBdt > 0
        ? (extraEarnedBdt / monthlyPlanBdt).toFixed(1)
        : "0.0";

    return {
      liveConfirmedCount,
      totalReturnedThisMonth,
      atRiskCount,
      overdueActiveCount,
      callsSaved,
      hoursSaved,
      extraEarnedBdt,
      planCoverageMultiple,
    };
  }, [
    filteredFacilityPatients,
    isDiagnostic,
    avgFeeBdt,
    monthlyPlanBdt,
    staffCallsSaved,
  ]);

  return (
    <main className="max-w-7xl mx-auto w-full px-4 sm:px-6 py-6 space-y-6">
      {/* Dashboard Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E4E4E7] pb-4">
        <div className="min-w-0">
          <h1 className="text-lg font-semibold tracking-tight text-[#09090B] truncate">
            {facilityName}
          </h1>
          <p className="mt-0.5 text-xs text-[#52525B]">
            {isDiagnostic
              ? "Monthly Diagnostic Test Retention & Revenue Recovery"
              : "Monthly Chronic-Care Retention & Revenue Recovery"}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {/* Compact Flat SMS Credits Strip */}
          <div
            className={`inline-flex items-center gap-2 rounded-md border px-2.5 py-1 text-xs ${
              isLowCredits
                ? "border-[#FDE68A] bg-[#FFFBEB] text-[#B45309]"
                : "border-[#E4E4E7] bg-white text-[#52525B]"
            }`}
          >
            <span className="inline-flex items-center gap-1.5 font-medium tabular-nums">
              <MessageSquare
                className={`h-3.5 w-3.5 ${
                  isLowCredits ? "text-[#B45309]" : "text-[#0F766E]"
                }`}
                aria-hidden="true"
              />
              <span>
                SMS Credits:{" "}
                <span
                  className={`font-semibold ${
                    isLowCredits ? "text-[#B45309]" : "text-[#09090B]"
                  }`}
                >
                  {smsCredits.toLocaleString()}
                </span>
              </span>
            </span>
            <button
              type="button"
              onClick={() => setIsBuySmsOpen(true)}
              className="rounded bg-[#0F766E] px-2 py-0.5 text-[11px] font-medium text-white hover:bg-[#115E59] transition-colors cursor-pointer"
            >
              Buy SMS
            </button>
          </div>

          <span className="inline-flex items-center rounded-md border border-[#E4E4E7] bg-white px-2.5 py-1.5 text-xs font-medium text-[#52525B] tabular-nums">
            {isDiagnostic ? "Avg. Test Fee:" : "Avg. Visit Fee:"}{" "}
            <span className="ml-1 font-semibold text-[#09090B]">
              BDT {formatNumber(avgFeeBdt)}
            </span>
          </span>

          <button
            type="button"
            onClick={() => setActiveView("staff")}
            className="inline-flex items-center gap-1.5 rounded-md border border-[#E4E4E7] bg-white px-3 py-1.5 text-xs font-medium text-[#09090B] hover:bg-[#FAFAFA] transition-colors cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5 text-[#52525B]" aria-hidden="true" />
            Back to Call Queue
          </button>
        </div>
      </div>

      {/* Row 1: Four High-Contrast Live KPI Cards */}
      <section
        aria-label="Key Retention and Revenue Metrics"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
      >
        {/* KPI 1: Patients Returned This Month */}
        <div className="rounded-lg border border-[#E4E4E7] bg-white p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-[#52525B]">
              Patients Returned This Month
            </span>
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-[#E4E4E7] bg-[#FAFAFA] text-[#0F766E]">
              <Users className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
          </div>
          <div className="mt-3">
            <p className="text-2xl font-semibold tracking-tight text-[#09090B] tabular-nums">
              {formatNumber(metrics.totalReturnedThisMonth)}
            </p>
            <p className="mt-1 text-xs text-[#52525B] tabular-nums">
              <span className="font-medium text-[#0F766E]">
                {metrics.liveConfirmedCount} confirmed
              </span>{" "}
              in active queue
            </p>
          </div>
        </div>

        {/* KPI 2: Missed / At-Risk Patients */}
        <div
          className={`rounded-lg border bg-white p-4 flex flex-col justify-between ${
            metrics.atRiskCount > 0
              ? "border-[#FECACA]"
              : "border-[#E4E4E7]"
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-[#52525B]">
              Missed / At-Risk Patients
            </span>
            <span
              className={`inline-flex h-7 w-7 items-center justify-center rounded-md border ${
                metrics.atRiskCount > 0
                  ? "border-[#FECACA] bg-[#FEF2F2] text-[#B91C1C]"
                  : "border-[#BBF7D0] bg-[#F0FDF4] text-[#15803D]"
              }`}
            >
              <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
          </div>
          <div className="mt-3">
            <div className="flex items-baseline gap-2">
              <p
                className={`text-2xl font-semibold tracking-tight tabular-nums ${
                  metrics.atRiskCount > 0
                    ? "text-[#B91C1C]"
                    : "text-[#15803D]"
                }`}
              >
                {formatNumber(metrics.atRiskCount)}
              </p>
              {metrics.atRiskCount > 0 && (
                <span className="rounded border border-[#FECACA] bg-[#FEF2F2] px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[#B91C1C]">
                  Needs Follow-Up
                </span>
              )}
            </div>
            <p className="mt-1 text-xs text-[#52525B] tabular-nums">
              {metrics.overdueActiveCount}{" "}
              {metrics.overdueActiveCount === 1 ? "patient" : "patients"}{" "}
              overdue right now
            </p>
          </div>
        </div>

        {/* KPI 3: Staff Calls Saved */}
        <div className="rounded-lg border border-[#E4E4E7] bg-white p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-[#52525B]">
              Staff Calls Saved
            </span>
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-[#E4E4E7] bg-[#FAFAFA] text-[#52525B]">
              <PhoneOff className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
          </div>
          <div className="mt-3">
            <p className="text-2xl font-semibold tracking-tight text-[#09090B] tabular-nums">
              {formatNumber(metrics.callsSaved)}
            </p>
            <p className="mt-1 text-xs text-[#52525B] tabular-nums">
              ~{metrics.hoursSaved} hrs saved{" "}
              <span className="text-[#A1A1AA]">(5 min/call)</span>
            </p>
          </div>
        </div>

        {/* KPI 4: Extra Visits Earned (BDT) */}
        <div className="rounded-lg border border-[#E4E4E7] bg-white p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-[#52525B]">
              {isDiagnostic
                ? "Extra Tests Earned (BDT)"
                : "Extra Visits Earned (BDT)"}
            </span>
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-[#E4E4E7] bg-[#FAFAFA] text-[#0F766E]">
              <Banknote className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
          </div>
          <div className="mt-3">
            <p className="text-2xl font-semibold tracking-tight text-[#0F766E] tabular-nums">
              BDT {formatNumber(metrics.extraEarnedBdt)}
            </p>
            <p className="mt-1 text-xs text-[#52525B] tabular-nums">
              Recovered via SMS &amp; priority calls ·{" "}
              <span className="font-medium text-[#09090B]">
                Covers plan {metrics.planCoverageMultiple}x
              </span>
            </p>
          </div>
        </div>
      </section>

      {/* Row 2: ROI Payback Calculator Slot (Member 3) */}
      <section aria-label="ROI Payback Calculator">
        <RoiCalculator />
      </section>

      {/* Row 3: Retention Analytics Charts Slot (Member 3) */}
      <section aria-label="Retention Analytics Charts">
        <RetentionCharts />
      </section>

      {/* Row 4: Recent Recovered Visits Ledger Slot (Member 3) */}
      <section aria-label="Recent Recovered Visits Ledger">
        <RecoveredVisitsTable />
      </section>

      <BuySmsModal
        isOpen={isBuySmsOpen}
        onClose={() => setIsBuySmsOpen(false)}
      />
    </main>
  );
}
