"use client";

import {
  Activity,
  BarChart3,
  ClipboardList,
  LogOut,
  Plus,
  RotateCcw,
  Shield,
} from "lucide-react";
import { useCareLoop } from "@/context/CareLoopContext";

export function TopNavbar() {
  const {
    currentUser,
    facilityMode,
    activeView,
    setActiveView,
    setIsAddDrawerOpen,
    setIsArchModalOpen,
    resetDemo,
    logout,
  } = useCareLoop();

  const facilityName =
    currentUser?.facilityName ??
    (facilityMode === "diagnostic"
      ? "Metro Diagnostic Center"
      : "Uttara Care Clinic");
  const facilityTypeLabel =
    facilityMode === "diagnostic" ? "Diagnostic" : "Clinic";

  return (
    <header className="sticky top-0 z-30 bg-white border-b border-[#E4E4E7]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 min-h-14 py-2 flex flex-wrap items-center justify-between gap-3">
        {/* Left: Brand + Active Multi-Tenant Facility */}
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="flex items-center gap-2 shrink-0">
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-md bg-[#0F766E] text-white">
              <Activity className="h-4 w-4" aria-hidden="true" />
            </span>
            <span className="text-base font-semibold tracking-tight text-[#09090B]">
              CareLoop
            </span>
            <span className="hidden xl:inline-block rounded border border-[#E4E4E7] bg-[#FAFAFA] px-1.5 py-0.5 text-[10px] font-medium text-[#52525B]">
              by Team Continuum
            </span>
          </div>

          <span
            className="hidden sm:inline-block h-4 w-px bg-[#E4E4E7]"
            aria-hidden="true"
          />

          <div className="flex items-center gap-1.5 min-w-0">
            <span className="truncate text-xs sm:text-sm font-medium text-[#09090B]">
              {facilityName}
            </span>
            <span className="shrink-0 rounded border border-[#E4E4E7] bg-[#FAFAFA] px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wide text-[#52525B]">
              {facilityTypeLabel}
            </span>
          </div>
        </div>

        {/* Center: Workspace Segmented Switcher */}
        <nav
          aria-label="Workspace view"
          className="order-3 md:order-2 w-full md:w-auto flex items-center rounded-md border border-[#E4E4E7] bg-[#FAFAFA] p-0.5"
        >
          <button
            type="button"
            onClick={() => setActiveView("staff")}
            className={`flex-1 md:flex-initial inline-flex items-center justify-center gap-1.5 rounded px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
              activeView === "staff"
                ? "bg-white text-[#09090B] border border-[#E4E4E7]"
                : "text-[#52525B] hover:text-[#09090B] border border-transparent"
            }`}
          >
            <ClipboardList className="h-3.5 w-3.5" aria-hidden="true" />
            Staff Workspace
          </button>
          <button
            type="button"
            onClick={() => setActiveView("manager")}
            className={`flex-1 md:flex-initial inline-flex items-center justify-center gap-1.5 rounded px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
              activeView === "manager"
                ? "bg-white text-[#09090B] border border-[#E4E4E7]"
                : "text-[#52525B] hover:text-[#09090B] border border-transparent"
            }`}
          >
            <BarChart3 className="h-3.5 w-3.5" aria-hidden="true" />
            Manager Dashboard
          </button>
        </nav>

        {/* Right: Primary Action & Utility Controls */}
        <div className="order-2 md:order-3 flex items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={() => setIsAddDrawerOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-md bg-[#0F766E] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#115E59] transition-colors cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Add Patient</span>
          </button>

          <button
            type="button"
            onClick={() => setIsArchModalOpen(true)}
            title="Architecture & Clinical Safety"
            className="inline-flex items-center gap-1.5 rounded-md border border-[#E4E4E7] bg-white px-2.5 py-1.5 text-xs font-medium text-[#52525B] hover:text-[#09090B] hover:bg-[#FAFAFA] transition-colors cursor-pointer"
          >
            <Shield className="h-3.5 w-3.5 text-[#0F766E]" aria-hidden="true" />
            <span className="hidden sm:inline">Architecture</span>
          </button>

          <button
            type="button"
            onClick={resetDemo}
            title="Reset demo data for active facility"
            className="inline-flex items-center gap-1.5 rounded-md border border-[#E4E4E7] bg-white px-2.5 py-1.5 text-xs font-medium text-[#52525B] hover:text-[#09090B] hover:bg-[#FAFAFA] transition-colors cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden lg:inline">Reset Demo</span>
          </button>

          <button
            type="button"
            onClick={logout}
            title="Sign out"
            className="inline-flex items-center gap-1.5 rounded-md border border-[#E4E4E7] bg-white px-2.5 py-1.5 text-xs font-medium text-[#52525B] hover:text-[#09090B] hover:bg-[#FAFAFA] transition-colors cursor-pointer"
          >
            {currentUser && (
              <span className="hidden xl:inline text-[#09090B] font-medium">
                {currentUser.fullName}
              </span>
            )}
            <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">Sign Out</span>
          </button>
        </div>
      </div>
    </header>
  );
}
