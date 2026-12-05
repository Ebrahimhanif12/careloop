"use client";

import { ShieldCheck, X } from "lucide-react";
import { useCareLoop } from "@/context/CareLoopContext";

export function ArchitectureSafetyModal() {
  const { isArchModalOpen, setIsArchModalOpen } = useCareLoop();

  if (!isArchModalOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Architecture and Clinical Safety"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#09090B]/30 p-4"
    >
      <div className="w-full max-w-lg rounded-lg border border-[#E4E4E7] bg-white">
        <div className="flex items-center justify-between border-b border-[#E4E4E7] px-5 py-4">
          <div className="flex items-center gap-2">
            <ShieldCheck
              className="h-4 w-4 text-[#0F766E]"
              aria-hidden="true"
            />
            <h2 className="text-sm font-semibold text-[#09090B]">
              Production Architecture &amp; Safety Guardrails
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setIsArchModalOpen(false)}
            aria-label="Close modal"
            className="rounded-md border border-[#E4E4E7] p-1.5 text-[#52525B] hover:text-[#09090B] hover:bg-[#FAFAFA] cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
        <div className="p-5 text-xs text-[#52525B]">
          Member 3 production blueprint modal (Next.js, Prisma 7, Supabase
          PostgreSQL 6-table RLS, zero clinical/prescription columns) mounts
          here.
        </div>
      </div>
    </div>
  );
}
