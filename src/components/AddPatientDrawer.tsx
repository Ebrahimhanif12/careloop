"use client";

import { X } from "lucide-react";
import { useCareLoop } from "@/context/CareLoopContext";

export function AddPatientDrawer() {
  const { isAddDrawerOpen, setIsAddDrawerOpen, facilityMode } = useCareLoop();

  if (!isAddDrawerOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Add Patient Follow-Up"
      className="fixed inset-0 z-50 flex justify-end bg-[#09090B]/30"
    >
      <div className="w-full max-w-md bg-white h-full border-l border-[#E4E4E7] flex flex-col">
        <div className="flex items-center justify-between border-b border-[#E4E4E7] px-5 py-4">
          <div>
            <h2 className="text-sm font-semibold text-[#09090B]">
              Add Follow-Up Patient
            </h2>
            <p className="text-xs text-[#52525B]">
              15-second notebook replacement ({facilityMode} mode)
            </p>
          </div>
          <button
            type="button"
            onClick={() => setIsAddDrawerOpen(false)}
            aria-label="Close drawer"
            className="rounded-md border border-[#E4E4E7] p-1.5 text-[#52525B] hover:text-[#09090B] hover:bg-[#FAFAFA] cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="p-5 text-xs text-[#52525B]">
          Member 2 standalone intake form &amp; Clinic Notebook batch importer
          mount here with zero edits to shared shell files.
        </div>
      </div>
    </div>
  );
}
