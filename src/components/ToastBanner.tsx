"use client";

import { CheckCircle2, X } from "lucide-react";
import { useCareLoop } from "@/context/CareLoopContext";

export function ToastBanner() {
  const { toastMessage, dismissToast } = useCareLoop();

  if (!toastMessage) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-4 right-4 z-50 max-w-sm rounded-md border border-[#27272A] bg-[#09090B] px-3.5 py-2.5 text-white flex items-center gap-2.5"
    >
      <CheckCircle2
        className="h-4 w-4 shrink-0 text-[#2DD4BF]"
        aria-hidden="true"
      />
      <p className="text-xs font-medium leading-snug text-white">
        {toastMessage}
      </p>
      <button
        type="button"
        onClick={dismissToast}
        aria-label="Dismiss notification"
        className="ml-1 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded text-[#A1A1AA] hover:text-white transition-colors cursor-pointer"
      >
        <X className="h-3.5 w-3.5" aria-hidden="true" />
      </button>
    </div>
  );
}
