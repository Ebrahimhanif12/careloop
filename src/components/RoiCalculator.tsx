"use client";
import { useMemo } from "react";
import { Calculator, HeartHandshake } from "lucide-react";
import { useCareLoop } from "@/context/CareLoopContext";

function formatNumber(value: number): string {
  return String(Math.round(value)).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

export function RoiCalculator() {
  const {
    avgFeeBdt,
    setAvgFeeBdt,
    monthlyPlanBdt,
    setMonthlyPlanBdt,
    filteredFacilityPatients,
    facilityMode,
  } = useCareLoop();

  const isDiagnostic = facilityMode === "diagnostic";

  const economics = useMemo(() => {
    const baselineReturned = isDiagnostic ? 12 : 18;
    const liveConfirmedCount = filteredFacilityPatients.filter(
      (patient) => patient.callOutcome === "confirmed"
    ).length;

    const totalReturned = baselineReturned + liveConfirmedCount;
    const grossRecoveredBdt = totalReturned * avgFeeBdt;
    const breakEvenCount =
      avgFeeBdt > 0 ? Math.ceil(monthlyPlanBdt / avgFeeBdt) : 0;
    const netMonthlyGainBdt = grossRecoveredBdt - monthlyPlanBdt;
    const roiMultiple =
      monthlyPlanBdt > 0
        ? (grossRecoveredBdt / monthlyPlanBdt).toFixed(1)
        : "0.0";

    return {
      totalReturned,
      grossRecoveredBdt,
      breakEvenCount,
      netMonthlyGainBdt,
      roiMultiple,
    };
  }, [filteredFacilityPatients, isDiagnostic, avgFeeBdt, monthlyPlanBdt]);

  const feeSliderValue = Math.min(2500, Math.max(300, avgFeeBdt));
  const planSliderValue = Math.min(6000, Math.max(1000, monthlyPlanBdt));
  const isNetPositive = economics.netMonthlyGainBdt >= 0;

  return (
    <div className="rounded-lg border border-[#E4E4E7] bg-white p-5 space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Calculator
              className="h-4 w-4 text-[#0F766E]"
              aria-hidden="true"
            />
            <h2 className="text-sm font-semibold text-[#09090B]">
              Subscription Payback &amp; Clinic Unit Economics
            </h2>
          </div>
          <p className="text-xs text-[#52525B]">
            Adjust average{" "}
            {isDiagnostic ? "diagnostic test fee" : "follow-up checkup fee"} and
            monthly plan cost to see how recovered visits pay back CareLoop
            while patients stay 100% free.
          </p>
        </div>

        <span className="shrink-0 inline-flex items-center gap-1.5 rounded-md border border-[#BBF7D0] bg-[#F0FDF4] px-2.5 py-1 text-[11px] font-medium text-[#15803D] tabular-nums">
          <HeartHandshake className="h-3.5 w-3.5" aria-hidden="true" />
          Patients always pay BDT 0
        </span>
      </div>

      {/* Two Interactive Sliders */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Slider 1: Average Visit / Test Fee */}
        <div className="rounded-md border border-[#E4E4E7] bg-[#FAFAFA] p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="roi-avg-fee-slider"
              className="text-xs font-medium text-[#09090B]"
            >
              {isDiagnostic
                ? "Average Blood Test Fee (BDT)"
                : "Average Checkup Fee (BDT)"}
            </label>
            <span className="rounded border border-[#E4E4E7] bg-white px-2 py-0.5 text-xs font-semibold text-[#09090B] tabular-nums">
              BDT {formatNumber(avgFeeBdt)}
            </span>
          </div>

          <input
            id="roi-avg-fee-slider"
            type="range"
            min={300}
            max={2500}
            step={50}
            value={feeSliderValue}
            onChange={(e) => setAvgFeeBdt(Number(e.target.value))}
            className="w-full h-1.5 rounded-full bg-[#E4E4E7] accent-[#0F766E] cursor-pointer"
          />

          <div className="flex items-center justify-between text-[11px] text-[#52525B] tabular-nums">
            <span>BDT 300</span>
            <span>BDT 1,400</span>
            <span>BDT 2,500</span>
          </div>
        </div>

        {/* Slider 2: Monthly CareLoop Subscription */}
        <div className="rounded-md border border-[#E4E4E7] bg-[#FAFAFA] p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="roi-monthly-plan-slider"
              className="text-xs font-medium text-[#09090B]"
            >
              Monthly CareLoop Subscription (BDT)
            </label>
            <span className="rounded border border-[#E4E4E7] bg-white px-2 py-0.5 text-xs font-semibold text-[#09090B] tabular-nums">
              BDT {formatNumber(monthlyPlanBdt)}
            </span>
          </div>

          <input
            id="roi-monthly-plan-slider"
            type="range"
            min={1000}
            max={6000}
            step={250}
            value={planSliderValue}
            onChange={(e) => setMonthlyPlanBdt(Number(e.target.value))}
            className="w-full h-1.5 rounded-full bg-[#E4E4E7] accent-[#0F766E] cursor-pointer"
          />

          <div className="flex items-center justify-between text-[11px] text-[#52525B] tabular-nums">
            <span>BDT 1,000</span>
            <span>BDT 3,500</span>
            <span>BDT 6,000</span>
          </div>
        </div>
      </div>

      {/* Live Payback Readout Strip (3 Stat Boxes) */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {/* Box 1: Break-Even Point */}
        <div className="rounded-md border border-[#E4E4E7] bg-[#FAFAFA] px-4 py-3.5">
          <p className="text-[11px] font-medium uppercase tracking-wide text-[#52525B]">
            Break-Even Point
          </p>
          <p className="mt-1.5 text-xl font-semibold text-[#09090B] tabular-nums">
            {economics.breakEvenCount}{" "}
            {isDiagnostic
              ? economics.breakEvenCount === 1
                ? "test"
                : "tests"
              : economics.breakEvenCount === 1
                ? "patient"
                : "patients"}
          </p>
          <p className="mt-1 text-xs text-[#52525B] tabular-nums">
            Just {economics.breakEvenCount} returning{" "}
            {isDiagnostic ? "tests" : "patients"} cover your plan
          </p>
        </div>

        {/* Box 2: Estimated Net Monthly Gain */}
        <div className="rounded-md border border-[#E4E4E7] bg-[#FAFAFA] px-4 py-3.5">
          <p className="text-[11px] font-medium uppercase tracking-wide text-[#52525B]">
            Estimated Net Monthly Gain
          </p>
          <p
            className={`mt-1.5 text-xl font-semibold tabular-nums ${
              isNetPositive ? "text-[#0F766E]" : "text-[#B91C1C]"
            }`}
          >
            {isNetPositive ? "+" : "-"}BDT{" "}
            {formatNumber(Math.abs(economics.netMonthlyGainBdt))}
          </p>
          <p className="mt-1 text-xs text-[#52525B] tabular-nums">
            BDT {formatNumber(economics.grossRecoveredBdt)} from{" "}
            {economics.totalReturned} returned{" "}
            {isDiagnostic ? "tests" : "visits"}
          </p>
        </div>

        {/* Box 3: Monthly ROI Multiple */}
        <div className="rounded-md border border-[#E4E4E7] bg-[#FAFAFA] px-4 py-3.5">
          <p className="text-[11px] font-medium uppercase tracking-wide text-[#52525B]">
            Monthly ROI Multiple
          </p>
          <p className="mt-1.5 text-xl font-semibold text-[#09090B] tabular-nums">
            {economics.roiMultiple}x
          </p>
          <p className="mt-1 text-xs text-[#52525B] tabular-nums">
            Gross revenue return on BDT {formatNumber(monthlyPlanBdt)}/mo plan
          </p>
        </div>
      </div>
    </div>
  );
}