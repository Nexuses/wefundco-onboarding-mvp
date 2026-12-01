"use client";

import Image from "next/image";
import type { ReactNode } from "react";
import type { OnboardingRole, StepKey } from "@/lib/onboarding.config";
import { useOnboarding } from "@/lib/onboarding-store";

export function OnboardingShell({
  role,
  step,
  progress,
  showSaveExit,
  canExit,
  onSaveExit,
  children,
  hideHeader,
}: {
  role: OnboardingRole;
  step: StepKey;
  progress: number;
  showSaveExit?: boolean;
  canExit?: boolean;
  onSaveExit?: () => void;
  children: ReactNode;
  hideHeader?: boolean;
}) {
  const { displayName } = useOnboarding();
  const totalBars = role === "vendor" ? 4 : 5;
  const filledCount = Math.max(
    1,
    Math.min(totalBars, Math.ceil(Math.min(Math.max(progress, 0), 1) * totalBars)),
  );
  const progressBars = Array.from({ length: totalBars }).map((_, index) =>
    index < filledCount ? "filled" : "empty",
  );

  return (
    <div className="min-h-screen w-full flex flex-col bg-gradient-main">
      <div className="lg:hidden fixed top-0 w-full z-20">
        <div className="flex items-center gap-0 w-full">
          {progressBars.map((state, idx) => (
            <div
              key={`mobile-${idx}`}
              className={`h-[6px] flex-1 rounded-none ${
                state === "filled" ? "bg-[#1895B2]" : "bg-[#D6EEF3]"
              }`}
            />
          ))}
        </div>
      </div>

      {!hideHeader && step !== "done" ? (
        <div className="flex flex-col items-start gap-xbig px-4 lg:px-xhuge py-8 lg:py-14 onboarding-wizard-header">
          <div className="flex justify-between items-center w-full pb-big">
            <Image
              src="/images/WeFundCoLogo.svg"
              width={151}
              height={40}
              alt="WeFundCo"
              className="w-[151px] h-10 object-contain"
              priority
            />
            {showSaveExit ? (
              <button
                type="button"
                disabled={!canExit}
                onClick={onSaveExit}
                className="text-sm font-semibold text-[#1A283E] hover:opacity-80 flex items-center gap-2 disabled:opacity-50"
              >
                <span className="text-sm font-medium text-text-title leading-5">
                  Save & Exit
                </span>
                <svg className="w-4 h-4" viewBox="0 0 16 16" fill="none">
                  <path
                    d="M13.8538 8.35354L9.35375 12.8535C9.25993 12.9474 9.13268 13.0001 9 13.0001C8.86732 13.0001 8.74007 12.9474 8.64625 12.8535C8.55243 12.7597 8.49972 12.6325 8.49972 12.4998C8.49972 12.3671 8.55243 12.2399 8.64625 12.146L12.2931 8.49979H2.5C2.36739 8.49979 2.24021 8.44711 2.14645 8.35334C2.05268 8.25958 2 8.1324 2 7.99979C2 7.86718 2.05268 7.74 2.14645 7.64624C2.24021 7.55247 2.36739 7.49979 2.5 7.49979H12.2931L8.64625 3.85354C8.55243 3.75972 8.49972 3.63247 8.49972 3.49979C8.49972 3.36711 8.55243 3.23986 8.64625 3.14604C8.74007 3.05222 8.86732 2.99951 9 2.99951C9.13268 2.99951 9.25993 3.05222 9.35375 3.14604L13.8538 7.64604C13.9002 7.69248 13.9371 7.74762 13.9623 7.80832C13.9874 7.86902 14.0004 7.93408 14.0004 7.99979C14.0004 8.0655 13.9874 8.13056 13.9623 8.19126C13.9371 8.25196 13.9002 8.3071 13.8538 8.35354Z"
                    fill="#3C495D"
                  />
                </svg>
              </button>
            ) : null}
          </div>

          <div className="flex flex-col items-start gap-3xs w-full">
            <div className="hidden lg:block w-full">
              <h1 className="text-3xl lg:text-[32px] font-semibold text-text-title leading-10 tracking-[-0.64px]">
                Hello! {displayName} <span className="text-[28px]">👋</span>
              </h1>
              <p className="text-sm font-medium text-text-body leading-[22px]">
                Let&apos;s get to know you! Filling these details helps us
                personalise your experience &amp; connect you with the right
                opportunities.
              </p>
            </div>
            <div className="lg:hidden flex items-center justify-start w-full">
              <Image
                src="/images/onboarding/mobile-greeting-icon.svg"
                alt="Mobile Greeting Icon"
                width={48}
                height={48}
              />
            </div>
          </div>

          <div className="hidden lg:flex items-center gap-sm w-full">
            {progressBars.map((state, idx) => (
              <div
                key={`desktop-${idx}`}
                className={`h-[6px] flex-1 rounded-full ${
                  state === "filled" ? "bg-[#1895B2]" : "bg-[#D6EEF3]"
                }`}
              />
            ))}
          </div>
        </div>
      ) : null}

      <div className="flex-1 flex flex-col px-4 lg:px-[144px]">{children}</div>
    </div>
  );
}
