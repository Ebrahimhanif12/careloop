"use client";

import {
  Activity,
  BarChart3,
  ClipboardList,
  Info,
  LogOut,
  Plus,
  RotateCcw,
  ShieldCheck,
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

  const signOutTitle = currentUser
    ? `Sign out (${currentUser.fullName})`
    : "Sign out";

  return (
    <header className="sticky top-0 z-30 bg-white border-b border-[#E4E4E7]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2 md:py-0 md:h-14 flex flex-wrap md:flex-nowrap items-center justify-between gap-2 md:gap-3">
        {/* Left: Brand + Active Facility */}
        <div className="flex items-center gap-2.5 min-w-0 shrink">
          <div className="flex items-center gap-2 shrink-0">
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-md bg-[#0F766E] text-white">
              <Activity className="h-4 w-4" aria-hidden="true" />
            </span>
            <span className="text-sm sm:text-base font-semibold tracking-tight text-[#09090B]">
              CareLoop
            </span>
          </div>

          <span
            className="hidden sm:inline-block h-4 w-px bg-[#E4E4E7] shrink-0"
            aria-hidden="true"
          />

          <span className="hidden sm:inline-block truncate text-xs sm:text-sm text-[#52525B]">
            {facilityName}
          </span>
        </div>

        {/* Center: Compact Workspace Switcher + Demo Prototype Note */}
        <div className="order-3 md:order-2 w-full md:w-auto flex flex-col md:flex-row items-center gap-1.5 md:gap-2.5 shrink-0">
          <nav
            aria-label="Workspace view"
            className="w-full md:w-auto shrink-0 flex items-center rounded-md border border-[#E4E4E7] bg-[#FAFAFA] p-0.5"
          >
            <button
              type="button"
              onClick={() => setActiveView("staff")}
              className={`flex-1 md:flex-initial inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded px-2.5 lg:px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                activeView === "staff"
                  ? "bg-white text-[#09090B] border border-[#E4E4E7]"
                  : "text-[#52525B] hover:text-[#09090B] border border-transparent"
              }`}
            >
              <ClipboardList
                className="h-3.5 w-3.5 shrink-0"
                aria-hidden="true"
              />
              <span>
                Staff<span className="md:hidden lg:inline"> Workspace</span>
              </span>
            </button>
            <button
              type="button"
              onClick={() => setActiveView("manager")}
              className={`flex-1 md:flex-initial inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded px-2.5 lg:px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                activeView === "manager"
                  ? "bg-white text-[#09090B] border border-[#E4E4E7]"
                  : "text-[#52525B] hover:text-[#09090B] border border-transparent"
              }`}
            >
              <BarChart3 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>
                Manager<span className="md:hidden lg:inline"> Dashboard</span>
              </span>
            </button>
          </nav>

          <p
            title="Workspace toggle is for demo prototype only. Production will enforce role-based login for Staff and Managers."
            className="flex md:hidden xl:flex items-center gap-1 text-[10px] leading-tight text-[#71717A] xl:max-w-[205px]"
          >
            <Info
              className="h-3 w-3 shrink-0 text-[#0F766E]"
              aria-hidden="true"
            />
            <span>
              Toggle just for demo. Role based login for Staff &amp; Manager
              will be implemented.
            </span>
          </p>
        </div>

        {/* Right: Primary Action & Subtle Utility Icon Controls */}
        <div className="order-2 md:order-3 flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => setIsAddDrawerOpen(true)}
            className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-md bg-[#0F766E] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#115E59] transition-colors cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Add Patient</span>
          </button>

          <button
            type="button"
            onClick={() => setIsArchModalOpen(true)}
            title="Safety & Roadmap — Architecture & Clinical Safety"
            aria-label="Safety & Roadmap"
            className="inline-flex h-8 w-8 lg:w-auto lg:px-2.5 items-center justify-center gap-1.5 whitespace-nowrap rounded-md border border-[#E4E4E7] bg-white text-xs font-medium text-[#52525B] hover:text-[#09090B] hover:bg-[#FAFAFA] transition-colors cursor-pointer"
          >
            <ShieldCheck
              className="h-3.5 w-3.5 shrink-0 text-[#0F766E]"
              aria-hidden="true"
            />
            <span className="hidden lg:inline">Safety &amp; Roadmap</span>
          </button>

          <button
            type="button"
            onClick={resetDemo}
            title="Reset Demo Data"
            aria-label="Reset Demo Data"
            className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[#E4E4E7] bg-white text-[#52525B] hover:text-[#09090B] hover:bg-[#FAFAFA] transition-colors cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          </button>

          <span
            className="mx-0.5 h-4 w-px bg-[#E4E4E7]"
            aria-hidden="true"
          />

          <button
            type="button"
            onClick={logout}
            title={signOutTitle}
            aria-label={signOutTitle}
            className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-transparent text-[#52525B] hover:border-[#E4E4E7] hover:bg-[#FAFAFA] hover:text-[#09090B] transition-colors cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </header>
  );
}
