"use client";

import { useState, type ReactNode } from "react";
import { Sidebar } from "@/components/layout/Sidebar";
import { SidebarUserCard } from "@/components/layout/SidebarUserCard";
import type { OnboardingRole } from "@/lib/onboarding.config";
import { ProfileLayoutContext } from "./ProfileLayoutContext";

/** "Complete Your Profile" page chrome. */
export function ProfileShell({
  role,
  tabs,
  rightPanel,
  mobilePanel,
  isFirst,
  isLast,
  onPrev,
  children,
}: {
  role: OnboardingRole;
  tabs: ReactNode;
  rightPanel: ReactNode;
  mobilePanel: ReactNode;
  isFirst: boolean;
  isLast: boolean;
  onPrev: () => void;
  children: ReactNode;
}) {
  const [footerEl, setFooterEl] = useState<HTMLElement | null>(null);
  const [saveEl, setSaveEl] = useState<HTMLElement | null>(null);
  const [showInfo, setShowInfo] = useState(true);

  return (
    <ProfileLayoutContext.Provider
      value={{ role, footerEl, saveEl, isFirst, isLast, onPrev }}
    >
      <div className="flex min-h-screen bg-neutral-surface-subtle">
        <Sidebar />
        <main className="min-w-0 flex-1 pb-[88px]">
          <div className="w-full lg:px-big lg:py-big xl:px-xl xl:py-lg">
            <div className="px-big py-md lg:px-0">
              <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-primary">
                Profile setup
              </p>
              <h1 className="mt-1 text-2xl font-semibold tracking-[-0.4px] text-text-title">
                Complete Your Profile
              </h1>
              <p className="mt-1 max-w-[520px] text-sm text-text-body">
                Fill in your details so investors and partners can discover and
                trust you.
              </p>
            </div>

            {showInfo ? (
              <div className="mx-big mb-4 flex items-start justify-between gap-4 rounded-xs border border-primary/20 bg-primary-surface-Soft px-4 py-3 text-sm text-text-title lg:mx-0 lg:mb-2xbig">
                <div className="flex items-start gap-3">
                  <span
                    className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-primary text-[10px] font-bold text-white"
                    aria-hidden
                  >
                    i
                  </span>
                  <p className="leading-5 text-text-body">
                    Details from your GST lookup are already filled in. Review
                    them, finish KYC, then complete the rest of your profile.
                  </p>
                </div>
                <button
                  type="button"
                  aria-label="Dismiss"
                  onClick={() => setShowInfo(false)}
                  className="shrink-0 rounded-xs px-1 text-text-muted transition hover:bg-white/70 hover:text-text-title"
                >
                  ✕
                </button>
              </div>
            ) : null}

            <div className="overflow-hidden bg-white lg:rounded-xl lg:border lg:border-neutral-border-soft lg:shadow-card">
              <div className="p-big">
                <div className="grid grid-cols-12 lg:gap-2 2xl:gap-6">
                  <div className="col-span-12 lg:col-span-8 lg:border-r lg:border-neutral-border-soft lg:pr-6">
                    {tabs}
                    <div className="mt-4 lg:hidden">{mobilePanel}</div>
                    <div className="mt-6">{children}</div>
                  </div>
                  <div className="hidden lg:col-span-4 lg:block lg:pl-4">
                    <div className="sticky top-6 rounded-xs border border-neutral-border-soft bg-[#EEF3F7] p-4">
                      {rightPanel}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </main>

        <div className="fixed inset-x-0 bottom-0 z-40">
          <div className="flex min-h-[72px] items-stretch">
            {/* Continues sidebar: same solid bg, no frosted footer look */}
            <div className="relative z-10 hidden w-[260px] shrink-0 items-center border-r border-neutral-border-soft bg-white px-4 lg:flex">
              <SidebarUserCard compact />
            </div>
            <div className="min-w-0 flex-1 border-t border-neutral-border-soft bg-white shadow-[0_-4px_20px_rgba(26,40,62,0.06)]">
              <div className="h-full w-full lg:px-big xl:px-xl">
                <div className="flex h-full min-h-[72px] items-center px-big">
                  <div className="grid w-full grid-cols-12 items-center lg:gap-2 2xl:gap-6">
                    <div
                      ref={setFooterEl}
                      className="col-span-12 flex items-center justify-between lg:col-span-8 lg:pr-6"
                    />
                    <div
                      ref={setSaveEl}
                      className="hidden items-center justify-end lg:col-span-4 lg:flex lg:pl-4"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </ProfileLayoutContext.Provider>
  );
}
