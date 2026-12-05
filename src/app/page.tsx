"use client";

import { AddPatientDrawer } from "@/components/AddPatientDrawer";
import { ArchitectureSafetyModal } from "@/components/ArchitectureSafetyModal";
import { LoginScreen } from "@/components/LoginScreen";
import { ManagerDashboard } from "@/components/ManagerDashboard";
import { StaffWorkspace } from "@/components/StaffWorkspace";
import { ToastBanner } from "@/components/ToastBanner";
import { TopNavbar } from "@/components/TopNavbar";
import { CareLoopProvider, useCareLoop } from "@/context/CareLoopContext";

function CareLoopAppShell() {
  const { isAuthenticated, activeView } = useCareLoop();

  if (!isAuthenticated) {
    return (
      <>
        <LoginScreen />
        <ToastBanner />
      </>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#FAFAFA] text-[#09090B]">
      <TopNavbar />
      <div className="flex-1">
        {activeView === "staff" ? <StaffWorkspace /> : <ManagerDashboard />}
      </div>
      <AddPatientDrawer />
      <ArchitectureSafetyModal />
      <ToastBanner />
    </div>
  );
}

export default function HomePage() {
  return (
    <CareLoopProvider>
      <CareLoopAppShell />
    </CareLoopProvider>
  );
}
