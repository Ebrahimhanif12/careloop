"use client";

import { useState, type FormEvent } from "react";
import {
  Activity,
  ArrowRight,
  Building2,
  FlaskConical,
  Lock,
  Mail,
  ShieldCheck,
} from "lucide-react";
import { useCareLoop } from "@/context/CareLoopContext";
import { DEMO_ACCOUNTS } from "@/lib/demoAuth";

export function LoginScreen() {
  const { login, loginAsFacility } = useCareLoop();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const result = login(email, password);
    if (!result.ok) {
      setError(result.error ?? "Invalid credentials.");
      return;
    }
    setError(null);
  };

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-[#09090B] flex flex-col items-center justify-center px-4 py-10">
      <div className="w-full max-w-[460px]">
        {/* Brand Header */}
        <div className="text-center mb-6">
          <div className="inline-flex items-center gap-2.5 mb-2">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-md bg-[#0F766E] text-white">
              <Activity className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="text-2xl font-semibold tracking-tight text-[#09090B]">
              CareLoop
            </span>
            <span className="rounded border border-[#E4E4E7] bg-white px-2 py-0.5 text-[11px] font-medium text-[#52525B]">
              by Team Continuum
            </span>
          </div>
          <p className="text-sm text-[#52525B] max-w-sm mx-auto">
            Managemed runs the clinic. CareLoop brings the patients back.
          </p>
        </div>

        {/* Sign-in Card */}
        <div className="rounded-lg border border-[#E4E4E7] bg-white p-6">
          <div className="mb-5">
            <h1 className="text-base font-semibold text-[#09090B]">
              Sign in to Facility Workspace
            </h1>
            <p className="mt-1 text-xs text-[#52525B]">
              Multi-tenant chronic-care follow-up portal for clinics and
              diagnostic centers.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div>
              <label
                htmlFor="careloop-email"
                className="block text-xs font-medium text-[#09090B] mb-1.5"
              >
                Staff Email
              </label>
              <div className="relative">
                <Mail
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#52525B]"
                  aria-hidden="true"
                />
                <input
                  id="careloop-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (error) setError(null);
                  }}
                  placeholder="admin@uttaraclinic.bd"
                  className="w-full rounded-md border border-[#E4E4E7] bg-white py-2 pl-9 pr-3 text-sm text-[#09090B] placeholder:text-[#A1A1AA] focus:border-[#0F766E] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="careloop-password"
                className="block text-xs font-medium text-[#09090B] mb-1.5"
              >
                Password
              </label>
              <div className="relative">
                <Lock
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#52525B]"
                  aria-hidden="true"
                />
                <input
                  id="careloop-password"
                  type="password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (error) setError(null);
                  }}
                  placeholder="Enter password"
                  className="w-full rounded-md border border-[#E4E4E7] bg-white py-2 pl-9 pr-3 text-sm text-[#09090B] placeholder:text-[#A1A1AA] focus:border-[#0F766E] focus:outline-none"
                />
              </div>
            </div>

            {error && (
              <div
                role="alert"
                className="rounded-md border border-[#FECACA] bg-[#FEF2F2] px-3 py-2 text-xs text-[#B91C1C]"
              >
                {error}
              </div>
            )}

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 rounded-md bg-[#0F766E] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#115E59] transition-colors cursor-pointer"
            >
              Sign In
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </form>

          {/* Divider */}
          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center" aria-hidden="true">
              <div className="w-full border-t border-[#E4E4E7]" />
            </div>
            <div className="relative flex justify-center">
              <span className="bg-white px-2.5 text-[11px] font-medium uppercase tracking-wide text-[#52525B]">
                Or sign in with a 1-click showcase account
              </span>
            </div>
          </div>

          {/* 1-Click Facility Account Cards */}
          <div className="space-y-2.5">
            {DEMO_ACCOUNTS.map((account) => {
              const isDiagnostic = account.facilityMode === "diagnostic";
              const subtitle = isDiagnostic
                ? "Recurring lab test follow-ups (HbA1c, Lipid, Thyroid)"
                : "Diabetes & High Blood Pressure follow-ups";

              return (
                <button
                  key={account.id}
                  type="button"
                  onClick={() => loginAsFacility(account.facilityMode)}
                  className="w-full text-left rounded-md border border-[#E4E4E7] bg-[#FAFAFA] hover:bg-white hover:border-[#0F766E] p-3.5 transition-colors group cursor-pointer"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3 min-w-0">
                      <span className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-[#E4E4E7] bg-white text-[#0F766E]">
                        {isDiagnostic ? (
                          <FlaskConical className="h-4 w-4" aria-hidden="true" />
                        ) : (
                          <Building2 className="h-4 w-4" aria-hidden="true" />
                        )}
                      </span>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-sm font-semibold text-[#09090B]">
                            {account.facilityName}
                          </span>
                          <span className="rounded border border-[#E4E4E7] bg-white px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wide text-[#52525B]">
                            {isDiagnostic ? "Diagnostic" : "Clinic"}
                          </span>
                        </div>
                        <p className="mt-0.5 text-xs text-[#52525B]">
                          {subtitle}
                        </p>
                        <p className="mt-1.5 text-[11px] text-[#52525B] tabular-nums">
                          {account.email} ·{" "}
                          <span className="font-mono text-[#09090B]">
                            {account.password}
                          </span>
                        </p>
                      </div>
                    </div>
                    <ArrowRight
                      className="mt-1 h-4 w-4 shrink-0 text-[#A1A1AA] group-hover:text-[#0F766E] transition-colors"
                      aria-hidden="true"
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Clinical Safety Footer */}
        <div className="mt-4 flex items-center justify-center gap-2 text-center text-xs text-[#52525B] px-2">
          <ShieldCheck
            className="h-4 w-4 shrink-0 text-[#0F766E]"
            aria-hidden="true"
          />
          <span>
            Scheduling &amp; follow-up assistant only — CareLoop never
            diagnoses, prescribes, or advises on medicine.
          </span>
        </div>
      </div>
    </div>
  );
}
