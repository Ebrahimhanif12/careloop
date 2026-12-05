"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  Activity,
  ArrowRight,
  Check,
  Copy,
  Info,
  Lock,
  Mail,
  ShieldCheck,
} from "lucide-react";
import { useCareLoop } from "@/context/CareLoopContext";
import { DEMO_ACCOUNTS } from "@/lib/demoAuth";

export function LoginScreen() {
  const { login, setIsArchModalOpen } = useCareLoop();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const handleFillDemo = (demoEmail: string, demoPassword: string) => {
    setEmail(demoEmail);
    setPassword(demoPassword);
    setError(null);
  };

  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) {
        clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const handleCopy = async (key: string, value: string) => {
    try {
      if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(value);
      } else if (typeof document !== "undefined") {
        const textarea = document.createElement("textarea");
        textarea.value = value;
        textarea.style.position = "fixed";
        textarea.style.opacity = "0";
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand("copy");
        document.body.removeChild(textarea);
      }
    } catch {
      return;
    }

    if (copyTimerRef.current) {
      clearTimeout(copyTimerRef.current);
    }
    setCopiedKey(key);
    copyTimerRef.current = setTimeout(() => {
      setCopiedKey(null);
      copyTimerRef.current = null;
    }, 1800);
  };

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
      <div className="w-full max-w-[460px] md:max-w-[860px]">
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
          <p className="text-sm text-[#52525B] max-w-md mx-auto">
            Clinic software runs the desk. CareLoop brings the patients back.
          </p>
        </div>

        {/* Responsive 2-Column Layout: Horizontal on Laptop (md+), Vertical on Mobile */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-stretch">
          {/* Left Panel: Sign-in Card */}
          <div className="rounded-lg border border-[#E4E4E7] bg-white p-6 flex flex-col justify-between">
            <div>
              <div className="mb-5">
                <h1 className="text-base font-semibold text-[#09090B]">
                  Sign in to Facility Workspace
                </h1>
                {/* <p className="mt-1 text-xs text-[#52525B]">
                  Multi-tenant chronic-care follow-up portal for clinics and
                  diagnostic centers.
                </p> */}
              </div>

              <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                <div>
                  <label
                    htmlFor="careloop-email"
                    className="block text-xs font-medium text-[#09090B] mb-1.5"
                  >
                   Email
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
            </div>
          </div>

          {/* Right Panel: Demo Credentials & Prototype Disclaimer */}
          <div className="rounded-lg border border-[#E4E4E7] bg-white p-6 flex flex-col justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-[#09090B]">
                Demo Login Info
              </p>
              {/* <p className="mt-1 text-xs text-[#52525B]">
                Enter either showcase account manually to explore Clinic or
                Diagnostic Center mode.
              </p> */}

              <div className="mt-3.5 space-y-2.5">
                {DEMO_ACCOUNTS.map((account) => {
                  const isDiagnostic = account.facilityMode === "diagnostic";
                  const emailKey = `${account.id}-email`;
                  const passwordKey = `${account.id}-password`;
                  const isEmailCopied = copiedKey === emailKey;
                  const isPasswordCopied = copiedKey === passwordKey;

                  return (
                    <div
                      key={account.id}
                      className="rounded-md border border-[#E4E4E7] bg-[#FAFAFA] px-3 py-2.5 text-xs"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-[#09090B] truncate">
                          {account.facilityName}
                        </span>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <span className="rounded border border-[#E4E4E7] bg-white px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wide text-[#52525B]">
                            {isDiagnostic ? "Diagnostic" : "Clinic"}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              handleFillDemo(account.email, account.password)
                            }
                            className="text-[11px] font-medium text-[#0F766E] bg-[#F0FDFA] border border-[#0F766E]/30 hover:bg-[#CCFBF1] rounded px-2 py-0.5 transition-colors cursor-pointer"
                          >
                            Use Demo
                          </button>
                        </div>
                      </div>

                      <div className="mt-2 space-y-1.5 text-[11px] text-[#52525B] tabular-nums">
                        <div className="flex items-center justify-between gap-2">
                          <p className="truncate">
                            Email:{" "}
                            <span className="font-mono text-[#09090B]">
                              {account.email}
                            </span>
                          </p>
                          <button
                            type="button"
                            onClick={() => handleCopy(emailKey, account.email)}
                            aria-label={`Copy ${account.facilityName} email`}
                            title="Copy email"
                            className={`shrink-0 inline-flex items-center gap-1 rounded border px-1.5 py-0.5 text-[10px] font-medium transition-colors cursor-pointer ${isEmailCopied
                                ? "border-[#BBF7D0] bg-[#F0FDF4] text-[#15803D]"
                                : "border-[#E4E4E7] bg-white text-[#52525B] hover:text-[#09090B] hover:border-[#D4D4D8]"
                              }`}
                          >
                            {isEmailCopied ? (
                              <>
                                <Check
                                  className="h-3 w-3"
                                  aria-hidden="true"
                                />
                                Copied
                              </>
                            ) : (
                              <>
                                <Copy className="h-3 w-3" aria-hidden="true" />

                              </>
                            )}
                          </button>
                        </div>

                        <div className="flex items-center justify-between gap-2">
                          <p className="truncate">
                            Password:{" "}
                            <span className="font-mono text-[#09090B]">
                              {account.password}
                            </span>
                          </p>
                          <button
                            type="button"
                            onClick={() =>
                              handleCopy(passwordKey, account.password)
                            }
                            aria-label={`Copy ${account.facilityName} password`}
                            title="Copy password"
                            className={`shrink-0 inline-flex items-center gap-1 rounded border px-1.5 py-0.5 text-[10px] font-medium transition-colors cursor-pointer ${isPasswordCopied
                                ? "border-[#BBF7D0] bg-[#F0FDF4] text-[#15803D]"
                                : "border-[#E4E4E7] bg-white text-[#52525B] hover:text-[#09090B] hover:border-[#D4D4D8]"
                              }`}
                          >
                            {isPasswordCopied ? (
                              <>
                                <Check
                                  className="h-3 w-3"
                                  aria-hidden="true"
                                />
                                Copied
                              </>
                            ) : (
                              <>
                                <Copy className="h-3 w-3" aria-hidden="true" />

                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="rounded-md border border-[#E4E4E7] bg-[#FAFAFA] p-3 flex items-start gap-2">
              <Info
                className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#52525B]"
                aria-hidden="true"
              />
              <div className="space-y-2">
                <p className="text-[11px] leading-relaxed text-[#52525B]">
                  This frontend prototype currently runs purely in browser{" "}
                  <code className="font-mono text-[#09090B]">localStorage</code>{" "}
                  with no live database, external auth integration, or live AI/ML
                  model/API yet.
                </p>
                <button
                  type="button"
                  onClick={() => setIsArchModalOpen(true)}
                  className="inline-flex items-center gap-1 text-[11px] font-medium text-[#0F766E] hover:text-[#115E59] hover:underline transition-colors cursor-pointer"
                >
                  <span>View Architecture &amp; Next Phase</span>
                  <ArrowRight className="h-3 w-3" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Clinical Safety Footer */}
        <div className="mt-5 flex items-center justify-center gap-2 text-center text-xs text-[#52525B] px-2">
          <ShieldCheck
            className="h-4 w-4 shrink-0 text-[#0F766E]"
            aria-hidden="true"
          />
          <span>
            Scheduling &amp; follow-up assistant only. CareLoop never
            diagnoses, prescribes, or advises on medicine.
          </span>
        </div>
      </div>
    </div>
  );
}
