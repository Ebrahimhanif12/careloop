"use client";

import { useMemo } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useCareLoop } from "@/context/CareLoopContext";
import type { CareTrack } from "@/types/patient";

interface CareTrackDatum {
  track: string;
  returned: number;
  atRisk: number;
}

interface FlatTooltipPayloadItem {
  name?: string | number;
  value?: string | number;
  color?: string;
}

interface FlatTooltipProps {
  active?: boolean;
  label?: string | number;
  payload?: ReadonlyArray<FlatTooltipPayloadItem>;
  suffix?: string;
}

function FlatChartTooltip({
  active,
  label,
  payload,
  suffix = "",
}: FlatTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;

  return (
    <div className="rounded-md border border-[#E4E4E7] bg-white px-3 py-2 text-xs">
      <p className="font-semibold text-[#09090B] mb-1.5">{label}</p>
      <div className="space-y-1">
        {payload.map((entry, idx) => (
          <div
            key={`${String(entry.name)}-${idx}`}
            className="flex items-center justify-between gap-4"
          >
            <span className="inline-flex items-center gap-1.5 text-[#52525B]">
              <span
                className="h-2 w-2 rounded-[2px] shrink-0"
                style={{ backgroundColor: entry.color ?? "#0F766E" }}
              />
              {entry.name}
            </span>
            <span className="font-semibold text-[#09090B] tabular-nums">
              {entry.value ?? 0}
              {suffix}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

const CLINIC_TRACK_ORDER: readonly CareTrack[] = [
  "Diabetes",
  "High Blood Pressure",
  "Diabetes & BP",
];

const DIAGNOSTIC_TRACK_ORDER: readonly CareTrack[] = [
  "HbA1c / Blood Sugar",
  "Lipid Profile",
  "Thyroid / CBC",
];

export function RetentionCharts() {
  const { monthlyTrendData, filteredFacilityPatients, facilityMode } =
    useCareLoop();

  const isDiagnostic = facilityMode === "diagnostic";

  const careTrackData = useMemo<CareTrackDatum[]>(() => {
    const preferredOrder = isDiagnostic
      ? DIAGNOSTIC_TRACK_ORDER
      : CLINIC_TRACK_ORDER;
    const buckets = new Map<string, CareTrackDatum>();

    for (const track of preferredOrder) {
      buckets.set(track, { track, returned: 0, atRisk: 0 });
    }

    for (const patient of filteredFacilityPatients) {
      const existing = buckets.get(patient.careTrack) ?? {
        track: patient.careTrack,
        returned: 0,
        atRisk: 0,
      };
      if (patient.callOutcome === "confirmed") {
        existing.returned += 1;
      } else {
        existing.atRisk += 1;
      }
      buckets.set(patient.careTrack, existing);
    }

    return Array.from(buckets.values());
  }, [filteredFacilityPatients, isDiagnostic]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Chart 1: 6-Month Return Rate Trend */}
      <div className="rounded-lg border border-[#E4E4E7] bg-white p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold text-[#09090B]">
              6-Month Return Rate Trend
            </h2>
            <p className="mt-0.5 text-xs text-[#52525B]">
              Follow-up completion rate (%) vs. paper notebook baseline.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-[11px] text-[#52525B]">
            <span className="inline-flex items-center gap-1.5">
              <span
                className="h-2.5 w-2.5 rounded-[2px] bg-[#D4D4D8]"
                aria-hidden="true"
              />
              Paper Notebook Baseline
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span
                className="h-2.5 w-2.5 rounded-[2px] bg-[#0F766E]"
                aria-hidden="true"
              />
              With CareLoop
            </span>
          </div>
        </div>

        <div className="h-[260px] w-full min-w-0">
          <ResponsiveContainer width="100%" height="100%" minWidth={0}>
            <BarChart
              data={monthlyTrendData}
              margin={{ top: 8, right: 8, left: -12, bottom: 0 }}
              barGap={4}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="#E4E4E7"
                vertical={false}
              />
              <XAxis
                dataKey="month"
                tick={{ fill: "#52525B", fontSize: 12 }}
                axisLine={{ stroke: "#E4E4E7" }}
                tickLine={false}
              />
              <YAxis
                domain={[0, 100]}
                tickFormatter={(value: number) => `${value}%`}
                tick={{ fill: "#52525B", fontSize: 12 }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                cursor={{ fill: "#FAFAFA" }}
                content={<FlatChartTooltip suffix="%" />}
              />
              <Bar
                dataKey="notebookBaseline"
                name="Paper Notebook Baseline"
                fill="#D4D4D8"
                radius={[3, 3, 0, 0]}
                maxBarSize={22}
              />
              <Bar
                dataKey="withCareLoop"
                name="With CareLoop"
                fill="#0F766E"
                radius={[3, 3, 0, 0]}
                maxBarSize={22}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Chart 2: Retention by Care Track */}
      <div className="rounded-lg border border-[#E4E4E7] bg-white p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold text-[#09090B]">
              Retention by Care Track
            </h2>
            <p className="mt-0.5 text-xs text-[#52525B]">
              Active queue split between confirmed returns and pending follow-ups.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-[11px] text-[#52525B]">
            <span className="inline-flex items-center gap-1.5">
              <span
                className="h-2.5 w-2.5 rounded-[2px] bg-[#0F766E]"
                aria-hidden="true"
              />
              Returned / Confirmed
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span
                className="h-2.5 w-2.5 rounded-[2px] bg-[#FCA5A5]"
                aria-hidden="true"
              />
              Pending / At-Risk
            </span>
          </div>
        </div>

        <div className="h-[260px] w-full min-w-0">
          <ResponsiveContainer width="100%" height="100%" minWidth={0}>
            <BarChart
              data={careTrackData}
              layout="vertical"
              margin={{ top: 8, right: 12, left: 4, bottom: 0 }}
              barGap={4}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="#E4E4E7"
                horizontal={false}
              />
              <XAxis
                type="number"
                allowDecimals={false}
                tick={{ fill: "#52525B", fontSize: 12 }}
                axisLine={{ stroke: "#E4E4E7" }}
                tickLine={false}
              />
              <YAxis
                type="category"
                dataKey="track"
                width={128}
                tick={{ fill: "#09090B", fontSize: 12 }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                cursor={{ fill: "#FAFAFA" }}
                content={<FlatChartTooltip />}
              />
              <Bar
                dataKey="returned"
                name="Returned / Confirmed"
                fill="#0F766E"
                radius={[0, 3, 3, 0]}
                maxBarSize={18}
              />
              <Bar
                dataKey="atRisk"
                name="Pending / At-Risk"
                fill="#FCA5A5"
                radius={[0, 3, 3, 0]}
                maxBarSize={18}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}