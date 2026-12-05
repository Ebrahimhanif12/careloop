"use client";

import { useMemo, useState } from "react";
import {
  AlertCircle,
  CalendarClock,
  CheckCircle2,
  MessageSquare,
  Phone,
  Search,
  X,
} from "lucide-react";
import { useCareLoop } from "@/context/CareLoopContext";
import type { PatientRecord, RiskBand } from "@/types/patient";

type QueueFilter =
  | "all"
  | "needs_call"
  | "high_risk"
  | "confirmed"
  | "rescheduled"
  | "no_answer";

const FILTER_OPTIONS: readonly { id: QueueFilter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "needs_call", label: "Needs Call" },
  { id: "high_risk", label: "High Risk" },
  { id: "confirmed", label: "Confirmed" },
  { id: "rescheduled", label: "Rescheduled" },
  { id: "no_answer", label: "No Answer" },
];

function getRiskBadgeStyle(riskBand: RiskBand): string {
  if (riskBand === "high") {
    return "text-[#B91C1C] bg-[#FEF2F2] border-[#FECACA]";
  }
  if (riskBand === "medium") {
    return "text-[#B45309] bg-[#FFFBEB] border-[#FDE68A]";
  }
  return "text-[#15803D] bg-[#F0FDF4] border-[#BBF7D0]";
}

function getRiskBandLabel(riskBand: RiskBand): string {
  if (riskBand === "high") return "High";
  if (riskBand === "medium") return "Medium";
  return "Low";
}

function getTimingMeta(daysOverdue: number): {
  label: string;
  className: string;
} {
  if (daysOverdue > 0) {
    return {
      label: `${daysOverdue} ${daysOverdue === 1 ? "day" : "days"} overdue`,
      className: "text-[#B91C1C]",
    };
  }
  if (daysOverdue === 0) {
    return {
      label: "Due today",
      className: "text-[#B45309]",
    };
  }
  if (daysOverdue === -1) {
    return {
      label: "Due tomorrow",
      className: "text-[#B45309]",
    };
  }
  const upcomingDays = Math.abs(daysOverdue);
  return {
    label: `In ${upcomingDays} days`,
    className: "text-[#52525B]",
  };
}

function getStatusBadge(patient: PatientRecord): {
  label: string;
  className: string;
} {
  if (patient.callOutcome === "confirmed") {
    return {
      label: "Confirmed",
      className: "text-[#15803D] bg-[#F0FDF4] border-[#BBF7D0]",
    };
  }
  if (patient.callOutcome === "rescheduled") {
    return {
      label: "Rescheduled",
      className: "text-[#B45309] bg-[#FFFBEB] border-[#FDE68A]",
    };
  }
  if (patient.callOutcome === "no_answer") {
    return {
      label: "No Answer",
      className: "text-[#52525B] bg-[#F4F4F5] border-[#E4E4E7]",
    };
  }
  if (patient.smsSent) {
    return {
      label: "SMS Sent",
      className: "text-[#0F766E] bg-[#F0FDFA] border-[#99F6E4]",
    };
  }
  return {
    label: "Pending",
    className: "text-[#52525B] bg-white border-[#E4E4E7]",
  };
}

export function PriorityCallList() {
  const {
    filteredFacilityPatients,
    selectedPatientId,
    setSelectedPatientId,
    facilityMode,
  } = useCareLoop();

  const [searchQuery, setSearchQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState<QueueFilter>("all");

  const kpiStats = useMemo(() => {
    let highRisk = 0;
    let overdue = 0;
    let confirmed = 0;

    for (const patient of filteredFacilityPatients) {
      if (patient.riskBand === "high") highRisk += 1;
      if (patient.daysOverdue > 0 && patient.callOutcome !== "confirmed") {
        overdue += 1;
      }
      if (patient.callOutcome === "confirmed") confirmed += 1;
    }

    return { highRisk, overdue, confirmed };
  }, [filteredFacilityPatients]);

  const visiblePatients = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();

    return filteredFacilityPatients.filter((patient) => {
      if (normalizedQuery) {
        const matchesName = patient.name
          .toLowerCase()
          .includes(normalizedQuery);
        const matchesPhone = patient.phone
          .toLowerCase()
          .includes(normalizedQuery);
        if (!matchesName && !matchesPhone) return false;
      }

      if (activeFilter === "needs_call") {
        return (
          patient.callOutcome === "pending" ||
          patient.callOutcome === "no_answer"
        );
      }
      if (activeFilter === "high_risk") {
        return patient.riskBand === "high";
      }
      if (activeFilter === "confirmed") {
        return patient.callOutcome === "confirmed";
      }
      if (activeFilter === "rescheduled") {
        return patient.callOutcome === "rescheduled";
      }
      if (activeFilter === "no_answer") {
        return patient.callOutcome === "no_answer";
      }

      return true;
    });
  }, [filteredFacilityPatients, searchQuery, activeFilter]);

  const hasActiveFilters =
    searchQuery.trim().length > 0 || activeFilter !== "all";

  return (
    <section aria-label="Daily Priority Call List" className="space-y-4">
      {/* Compact 3-Stat KPI Strip */}
      <div className="grid grid-cols-3 gap-3">
        <div className="rounded-lg border border-[#E4E4E7] bg-white px-4 py-3">
          <div className="flex items-center justify-between gap-1">
            <span className="text-[11px] font-medium uppercase tracking-wide text-[#52525B]">
              High Risk
            </span>
            <AlertCircle
              className="h-3.5 w-3.5 text-[#B91C1C]"
              aria-hidden="true"
            />
          </div>
          <p className="mt-1 text-2xl font-semibold text-[#B91C1C] tabular-nums">
            {kpiStats.highRisk}
          </p>
        </div>

        <div className="rounded-lg border border-[#E4E4E7] bg-white px-4 py-3">
          <div className="flex items-center justify-between gap-1">
            <span className="text-[11px] font-medium uppercase tracking-wide text-[#52525B]">
              Overdue
            </span>
            <CalendarClock
              className="h-3.5 w-3.5 text-[#B45309]"
              aria-hidden="true"
            />
          </div>
          <p className="mt-1 text-2xl font-semibold text-[#09090B] tabular-nums">
            {kpiStats.overdue}
          </p>
        </div>

        <div className="rounded-lg border border-[#E4E4E7] bg-white px-4 py-3">
          <div className="flex items-center justify-between gap-1">
            <span className="text-[11px] font-medium uppercase tracking-wide text-[#52525B]">
              Confirmed
            </span>
            <CheckCircle2
              className="h-3.5 w-3.5 text-[#15803D]"
              aria-hidden="true"
            />
          </div>
          <p className="mt-1 text-2xl font-semibold text-[#0F766E] tabular-nums">
            {kpiStats.confirmed}
          </p>
        </div>
      </div>

      {/* Main Queue Card */}
      <div className="rounded-lg border border-[#E4E4E7] bg-white overflow-hidden">
        {/* Header + Toolbar */}
        <div className="border-b border-[#E4E4E7] p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold text-[#09090B]">
                Daily Priority Call List
              </h2>
              <p className="text-xs text-[#52525B]">
                {facilityMode === "diagnostic"
                  ? "Ranked by recurring lab-test dropout risk — highest urgency first."
                  : "Ranked by chronic-care dropout risk — call highest urgency first."}
              </p>
            </div>
            <span className="shrink-0 rounded border border-[#E4E4E7] bg-[#FAFAFA] px-2 py-0.5 text-xs font-medium text-[#52525B] tabular-nums">
              {visiblePatients.length} / {filteredFacilityPatients.length}
            </span>
          </div>

          {/* Search Input */}
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#52525B]"
              aria-hidden="true"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search patient name or BD mobile number..."
              className="w-full rounded-md border border-[#E4E4E7] bg-[#FAFAFA] py-2 pl-8 pr-8 text-xs text-[#09090B] placeholder:text-[#A1A1AA] focus:border-[#0F766E] focus:bg-white focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#52525B] hover:text-[#09090B] cursor-pointer"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </div>

          {/* Filter Pills */}
          <div className="flex flex-wrap items-center gap-1.5">
            {FILTER_OPTIONS.map((option) => {
              const isActive = activeFilter === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => setActiveFilter(option.id)}
                  className={`rounded-md border px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                    isActive
                      ? "border-[#0F766E] bg-[#0F766E] text-white"
                      : "border-[#E4E4E7] bg-white text-[#52525B] hover:text-[#09090B] hover:bg-[#FAFAFA]"
                  }`}
                >
                  {option.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Ranked Patient Rows */}
        {visiblePatients.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <p className="text-sm font-medium text-[#09090B]">
              No matching follow-ups
            </p>
            <p className="mt-1 text-xs text-[#52525B]">
              Try clearing your search or switching status filters.
            </p>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery("");
                  setActiveFilter("all");
                }}
                className="mt-3 inline-flex items-center rounded-md border border-[#E4E4E7] bg-white px-3 py-1.5 text-xs font-medium text-[#09090B] hover:bg-[#FAFAFA] cursor-pointer"
              >
                Clear filters
              </button>
            )}
          </div>
        ) : (
          <ul className="divide-y divide-[#E4E4E7]">
            {visiblePatients.map((patient) => {
              const isSelected = patient.id === selectedPatientId;
              const isConfirmed = patient.callOutcome === "confirmed";
              const timing = getTimingMeta(patient.daysOverdue);
              const statusBadge = getStatusBadge(patient);
              const primaryReason =
                patient.riskReasons[0] ?? "Scheduled follow-up";

              return (
                <li key={patient.id}>
                  <button
                    type="button"
                    onClick={() => setSelectedPatientId(patient.id)}
                    className={`w-full text-left px-4 py-3.5 transition-colors cursor-pointer ${
                      isSelected
                        ? "border-l-2 border-l-[#0F766E] bg-[#F4F4F5]/60 pl-[14px]"
                        : "hover:bg-[#FAFAFA]"
                    } ${isConfirmed ? "opacity-75" : ""}`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      {/* Left Content */}
                      <div className="min-w-0 flex-1 space-y-1.5">
                        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5">
                          <span className="text-sm font-semibold text-[#09090B] truncate">
                            {patient.name}
                          </span>
                          <span className="inline-flex items-center gap-1 text-xs text-[#52525B] tabular-nums">
                            <Phone className="h-3 w-3" aria-hidden="true" />
                            {patient.phone}
                          </span>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 text-xs">
                          <span className="rounded border border-[#E4E4E7] bg-[#FAFAFA] px-1.5 py-0.5 text-[11px] font-medium text-[#09090B]">
                            {patient.careTrack}
                          </span>
                          <span className="text-[#52525B] truncate">
                            {patient.doctorOrTest}
                          </span>
                        </div>

                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
                          <span
                            className={`font-medium tabular-nums ${timing.className}`}
                          >
                            {timing.label}
                          </span>
                          <span className="text-[#D4D4D8]" aria-hidden="true">
                            ·
                          </span>
                          <span className="text-[#52525B] truncate">
                            {primaryReason}
                          </span>
                        </div>
                      </div>

                      {/* Right Badges */}
                      <div className="shrink-0 flex flex-col items-end gap-1.5">
                        <span
                          className={`inline-flex items-center rounded border px-2 py-0.5 text-xs font-semibold tabular-nums ${getRiskBadgeStyle(
                            patient.riskBand
                          )}`}
                        >
                          {patient.dropoutScore}%{" "}
                          {getRiskBandLabel(patient.riskBand)}
                        </span>

                        <div className="flex items-center gap-1.5">
                          {patient.smsSent &&
                            patient.callOutcome !== "pending" && (
                              <span
                                title="Bangla SMS Sent"
                                className="inline-flex items-center gap-0.5 rounded border border-[#E4E4E7] bg-white px-1.5 py-0.5 text-[10px] font-medium text-[#52525B]"
                              >
                                <MessageSquare
                                  className="h-2.5 w-2.5 text-[#0F766E]"
                                  aria-hidden="true"
                                />
                                SMS
                              </span>
                            )}
                          <span
                            className={`inline-flex items-center rounded border px-1.5 py-0.5 text-[11px] font-medium ${statusBadge.className}`}
                          >
                            {statusBadge.label}
                          </span>
                        </div>
                      </div>
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}
