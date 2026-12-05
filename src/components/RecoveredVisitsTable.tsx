
"use client";

import { useMemo } from "react";
import {
  CheckCircle2,
  ClipboardCheck,
  MessageSquare,
  PhoneCall,
} from "lucide-react";
import { useCareLoop } from "@/context/CareLoopContext";

function formatNumber(value: number): string {
  return String(Math.round(value)).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

export function RecoveredVisitsTable() {
  const { filteredFacilityPatients, avgFeeBdt, facilityMode } = useCareLoop();

  const isDiagnostic = facilityMode === "diagnostic";

  const confirmedPatients = useMemo(
    () =>
      filteredFacilityPatients.filter(
        (patient) => patient.callOutcome === "confirmed"
      ),
    [filteredFacilityPatients]
  );

  const totalRecoveredValue = confirmedPatients.length * avgFeeBdt;

  return (
    <div className="rounded-lg border border-[#E4E4E7] bg-white overflow-hidden">
      {/* Header Bar */}
      <div className="border-b border-[#E4E4E7] px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <ClipboardCheck
              className="h-4 w-4 text-[#0F766E]"
              aria-hidden="true"
            />
            <h2 className="text-sm font-semibold text-[#09090B]">
              {isDiagnostic
                ? "Recent Recovered Tests Ledger"
                : "Recent Recovered Visits Ledger"}
            </h2>
          </div>
          <p className="mt-0.5 text-xs text-[#52525B]">
            Audit log of returning chronic-care patients confirmed from the
            active queue.
          </p>
        </div>

        <span className="shrink-0 inline-flex items-center gap-1.5 rounded-md border border-[#BBF7D0] bg-[#F0FDF4] px-2.5 py-1 text-xs font-semibold text-[#0F766E] tabular-nums">
          <CheckCircle2 className="h-3.5 w-3.5 text-[#15803D]" aria-hidden="true" />
          {confirmedPatients.length} confirmed · BDT{" "}
          {formatNumber(totalRecoveredValue)}
        </span>
      </div>

      {/* Table or Empty State */}
      {confirmedPatients.length === 0 ? (
        <div className="px-6 py-10 text-center">
          <p className="text-sm font-medium text-[#09090B]">
            No confirmed visits logged yet
          </p>
          <p className="mt-1 text-xs text-[#52525B]">
            Confirm a returning patient in the Staff Workspace to record their
            recovered {isDiagnostic ? "test" : "visit"} value here.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] text-left border-collapse">
            <thead>
              <tr className="border-b border-[#E4E4E7] bg-[#FAFAFA] text-[11px] font-medium uppercase tracking-wide text-[#52525B]">
                <th scope="col" className="px-5 py-3">
                  Patient
                </th>
                <th scope="col" className="px-4 py-3">
                  Care Track
                </th>
                <th scope="col" className="px-4 py-3">
                  Recovery Channel
                </th>
                <th scope="col" className="px-4 py-3">
                  Staff Note / Follow-up
                </th>
                <th scope="col" className="px-5 py-3 text-right">
                  Recovered Value
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E4E4E7] text-xs">
              {confirmedPatients.map((patient) => {
                const channel = patient.recoveredVia ?? "Priority Call";
                const isSmsChannel = channel === "SMS";

                return (
                  <tr
                    key={patient.id}
                    className="hover:bg-[#FAFAFA] transition-colors"
                  >
                    <td className="px-5 py-3.5 align-top">
                      <p className="font-semibold text-[#09090B]">
                        {patient.name}
                      </p>
                      <p className="mt-0.5 text-[11px] text-[#52525B] tabular-nums">
                        {patient.phone}
                      </p>
                    </td>

                    <td className="px-4 py-3.5 align-top">
                      <span className="inline-block rounded border border-[#E4E4E7] bg-[#FAFAFA] px-2 py-0.5 text-[11px] font-medium text-[#09090B]">
                        {patient.careTrack}
                      </span>
                      <p className="mt-1 text-[11px] text-[#52525B]">
                        {patient.doctorOrTest}
                      </p>
                    </td>

                    <td className="px-4 py-3.5 align-top">
                      {isSmsChannel ? (
                        <span className="inline-flex items-center gap-1 rounded border border-[#BBF7D0] bg-[#F0FDF4] px-2 py-0.5 text-[11px] font-medium text-[#15803D]">
                          <MessageSquare
                            className="h-3 w-3"
                            aria-hidden="true"
                          />
                          SMS
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded border border-[#E4E4E7] bg-[#F4F4F5] px-2 py-0.5 text-[11px] font-medium text-[#09090B]">
                          <PhoneCall
                            className="h-3 w-3 text-[#52525B]"
                            aria-hidden="true"
                          />
                          Priority Call
                        </span>
                      )}
                    </td>

                    <td className="px-4 py-3.5 align-top text-[#52525B] max-w-xs">
                      <p className="leading-relaxed">
                        {patient.staffNote || "Confirmed for upcoming visit"}
                      </p>
                    </td>

                    <td className="px-5 py-3.5 align-top text-right whitespace-nowrap">
                      <span className="font-semibold text-[#0F766E] tabular-nums">
                        BDT {formatNumber(avgFeeBdt)}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}