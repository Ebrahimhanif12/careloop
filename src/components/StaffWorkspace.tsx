"use client";

import { PatientInspector } from "@/components/PatientInspector";
import { PriorityCallList } from "@/components/PriorityCallList";

export function StaffWorkspace() {
  return (
    <main className="max-w-7xl mx-auto w-full px-4 sm:px-6 py-5">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-6">
          <PriorityCallList />
        </div>
        <div className="lg:col-span-6">
          <PatientInspector />
        </div>
      </div>
    </main>
  );
}
