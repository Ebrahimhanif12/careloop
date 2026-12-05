"use client";

import { MessageSquare } from "lucide-react";
import type { PatientRecord } from "@/types/patient";

export interface BanglaSmsPhoneProps {
  patient: PatientRecord;
}

export function BanglaSmsPhone({ patient }: BanglaSmsPhoneProps) {
  return (
    <div className="rounded-lg border border-[#E4E4E7] bg-white p-4">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <MessageSquare
            className="h-4 w-4 text-[#0F766E]"
            aria-hidden="true"
          />
          <h3 className="text-sm font-semibold text-[#09090B]">
            Feature-Phone Bangla SMS
          </h3>
        </div>
        <span className="rounded border border-[#E4E4E7] bg-[#FAFAFA] px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide text-[#52525B]">
          Member 2 Module
        </span>
      </div>
      <p className="mt-2 text-xs text-[#52525B]">
        Ready for <span className="font-medium text-[#09090B]">{patient.name}</span>{" "}
        (<span className="tabular-nums">{patient.phone}</span>) — interactive
        Bangla SMS simulator and tone switcher mount here.
      </p>
    </div>
  );
}
