"use client";

import { useMemo, useState } from "react";
import { Search, Send, X } from "lucide-react";
import { BulkSmsModal } from "@/components/BulkSmsModal";
import { useCareLoop } from "@/context/CareLoopContext";
import type { PatientRecord, RiskBand } from "@/types/patient";

type QueueFilter = "all" | "needs_call" | "high_risk" | "confirmed";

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

function getTimingMeta(
  daysOverdue: number,
  isConfirmed: boolean
): {
  label: string;
  className: string;
} {
  if (daysOverdue > 0) {
    return {
      label: `${daysOverdue}d overdue`,
      className: isConfirmed ? "text-[#52525B]" : "text-[#B91C1C] font-medium",
    };
  }
  if (daysOverdue === 0) {
    return {
      label: "Due today",
      className: isConfirmed ? "text-[#52525B]" : "text-[#B45309] font-medium",
    };
  }
  if (daysOverdue === -1) {
    return {
      label: "Due tomorrow",
      className: isConfirmed ? "text-[#52525B]" : "text-[#B45309] font-medium",
    };
  }
  const upcomingDays = Math.abs(daysOverdue);
  return {
    label: `In ${upcomingDays}d`,
    className: "text-[#52525B]",
  };
}

function getStatusMeta(patient: PatientRecord): {
  label: string;
  className: string;
} {
  if (patient.callOutcome === "confirmed") {
    return {
      label: "Confirmed",
      className: "text-[#15803D] font-medium",
    };
  }
  if (patient.callOutcome === "rescheduled") {
    return {
      label: "Rescheduled",
      className: "text-[#B45309] font-medium",
    };
  }
  if (patient.callOutcome === "no_answer") {
    return {
      label: "No Answer",
      className: "text-[#52525B] font-medium",
    };
  }
  if (patient.smsSent) {
    return {
      label: "SMS Sent",
      className: "text-[#0F766E] font-medium",
    };
  }
  return {
    label: "Pending",
    className: "text-[#52525B]",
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
  const [isBulkModalOpen, setIsBulkModalOpen] = useState(false);

  const tabCounts = useMemo(() => {
    let needsCall = 0;
    let highRisk = 0;
    let confirmed = 0;

    for (const patient of filteredFacilityPatients) {
      if (patient.callOutcome === "confirmed") {
        confirmed += 1;
      } else {
        needsCall += 1;
        if (patient.riskBand === "high") {
          highRisk += 1;
        }
      }
    }

    return {
      all: filteredFacilityPatients.length,
      needsCall,
      highRisk,
      confirmed,
    };
  }, [filteredFacilityPatients]);

  const filterTabs: readonly {
    id: QueueFilter;
    label: string;
    count: number;
    countClassName: string;
  }[] = [
    {
      id: "all",
      label: "All",
      count: tabCounts.all,
      countClassName: "text-[#52525B]",
    },
    {
      id: "needs_call",
      label: "Needs Call",
      count: tabCounts.needsCall,
      countClassName: "text-[#52525B]",
    },
    {
      id: "high_risk",
      label: "High Risk",
      count: tabCounts.highRisk,
      countClassName:
        tabCounts.highRisk > 0 ? "text-[#B91C1C]" : "text-[#52525B]",
    },
    {
      id: "confirmed",
      label: "Confirmed",
      count: tabCounts.confirmed,
      countClassName: "text-[#0F766E]",
    },
  ];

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
        return patient.callOutcome !== "confirmed";
      }
      if (activeFilter === "high_risk") {
        return (
          patient.riskBand === "high" && patient.callOutcome !== "confirmed"
        );
      }
      if (activeFilter === "confirmed") {
        return patient.callOutcome === "confirmed";
      }

      return true;
    });
  }, [filteredFacilityPatients, searchQuery, activeFilter]);

  const hasActiveFilters =
    searchQuery.trim().length > 0 || activeFilter !== "all";

  return (
    <>
      <section
        aria-label="Daily Priority Call List"
        className="rounded-lg border border-[#E4E4E7] bg-white overflow-hidden"
      >
        {/* Header + Search + Inline Filter Tabs */}
        <div className="border-b border-[#E4E4E7] px-4 pt-4">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <h2 className="text-sm font-semibold text-[#09090B]">
                Daily Priority Call List
              </h2>
              <p className="mt-0.5 text-xs text-[#52525B]">
                {facilityMode === "diagnostic"
                  ? "Ranked by recurring lab-test dropout risk."
                  : "Ranked by chronic-care dropout risk."}
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <span className="rounded border border-[#E4E4E7] bg-[#FAFAFA] px-2 py-0.5 text-[11px] font-medium text-[#52525B] tabular-nums">
                {visiblePatients.length} shown
              </span>
              <button
                type="button"
                onClick={() => setIsBulkModalOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-md border border-[#E4E4E7] bg-white px-2.5 py-1 text-xs font-medium text-[#09090B] hover:border-[#0F766E] hover:bg-[#FAFAFA] transition-colors cursor-pointer"
              >
                <Send
                  className="h-3 w-3 text-[#0F766E]"
                  aria-hidden="true"
                />
                <span>Bulk SMS</span>
              </button>
            </div>
          </div>

        {/* Instant Search Input */}
        <div className="relative mt-3">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#71717A]"
            aria-hidden="true"
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search patient name or phone..."
            aria-label="Search patient name or phone"
            className="w-full rounded-md border border-[#E4E4E7] bg-[#FAFAFA] py-1.5 pl-8 pr-8 text-xs text-[#09090B] placeholder:text-[#A1A1AA] focus:border-[#0F766E] focus:bg-white focus:outline-none"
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

        {/* 4 Clean Filter Tabs with Live Counts */}
        <div
          role="tablist"
          aria-label="Filter priority call queue"
          className="mt-3 -mb-px flex items-center gap-4 sm:gap-5 overflow-x-auto"
        >
          {filterTabs.map((tab) => {
            const isActive = activeFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveFilter(tab.id)}
                className={`inline-flex items-center gap-1.5 whitespace-nowrap border-b-2 pb-2.5 text-xs transition-colors cursor-pointer ${
                  isActive
                    ? "border-[#0F766E] font-medium text-[#09090B]"
                    : "border-transparent font-normal text-[#52525B] hover:text-[#09090B]"
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`text-[11px] font-semibold tabular-nums ${tab.countClassName}`}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 2-Line Scannable Patient Rows */}
      {visiblePatients.length === 0 ? (
        <div className="px-6 py-12 text-center">
          <p className="text-sm font-medium text-[#09090B]">
            No matching follow-ups
          </p>
          <p className="mt-1 text-xs text-[#52525B]">
            Try clearing your search or switching queue tabs.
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
            const timing = getTimingMeta(patient.daysOverdue, isConfirmed);
            const status = getStatusMeta(patient);

            return (
              <li key={patient.id}>
                <button
                  type="button"
                  onClick={() => setSelectedPatientId(patient.id)}
                  className={`w-full text-left py-3 px-4 border-l-2 transition-colors cursor-pointer ${
                    isSelected
                      ? "border-l-[#0F766E] bg-[#F4F4F5]/70"
                      : "border-l-transparent hover:bg-[#FAFAFA]"
                  } ${isConfirmed ? "opacity-75" : ""}`}
                >
                  {/* Line 1: Patient Name + Single Risk Score Badge */}
                  <div className="flex items-center justify-between gap-3">
                    <span className="truncate font-medium text-sm text-[#09090B]">
                      {patient.name}
                    </span>
                    <span
                      className={`shrink-0 inline-flex items-center rounded border px-1.5 py-0.5 text-[11px] font-semibold tabular-nums ${getRiskBadgeStyle(
                        patient.riskBand
                      )}`}
                    >
                      {patient.dropoutScore}% {getRiskBandLabel(patient.riskBand)}
                    </span>
                  </div>

                  {/* Line 2: Timing · Care Track · Concise Status */}
                  <div className="mt-1 flex items-center gap-1.5 text-xs min-w-0 truncate">
                    <span className={`shrink-0 tabular-nums ${timing.className}`}>
                      {timing.label}
                    </span>
                    <span className="text-[#D4D4D8] shrink-0" aria-hidden="true">
                      ·
                    </span>
                    <span className="truncate text-[#52525B]">
                      {patient.careTrack}
                    </span>
                    <span className="text-[#D4D4D8] shrink-0" aria-hidden="true">
                      ·
                    </span>
                    <span className={`shrink-0 ${status.className}`}>
                      {status.label}
                    </span>
                  </div>
                </button>
              </li>
            );
          })}
        </ul>
      )}
      </section>

      <BulkSmsModal
        isOpen={isBulkModalOpen}
        onClose={() => setIsBulkModalOpen(false)}
      />
    </>
  );
}
