"use client";

import { useState, type ReactNode } from "react";
import { Sidebar } from "@/components/layout/Sidebar";
import type { OnboardingRole } from "@/lib/onboarding.config";
import { ProfileLayoutContext } from "./ProfileLayoutContext";

/** "Complete Your Profile" page chrome, ported from ProfileShell.vue (wefundco-frontend-main). */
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
      <div className="min-h-screen flex bg-white">
        <Sidebar />
        <main className="flex-1 min-w-0 pb-24">
          <div className="w-full lg:py-big lg:px-big xl:py-lg xl:px-xl">
            <div className="px-big lg:px-0 py-md">
              <h1 className="text-2xl font-semibold text-text-title">
                Complete Your Profile
              </h1>
              <p className="mt-1 text-sm text-text-muted">
                Fill in your details so investors and partners can discover and
                trust you.
              </p>
            </div>

            {showInfo ? (
              <div className="mx-big lg:mx-0 mb-4 lg:mb-2xbig flex items-center justify-between gap-4 rounded-lg border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-slate-700">
                <span>
                  Your business details from the GST lookup are already
                  filled in. Review them and complete the rest.
                </span>
                <button
                  type="button"
                  aria-label="Dismiss"
                  onClick={() => setShowInfo(false)}
                  className="shrink-0 text-slate-500 hover:text-slate-800"
                >
                  ✕
                </button>
              </div>
            ) : null}

            <div className="lg:rounded-xl lg:border lg:border-neutral-border-soft lg:bg-white">
              <div className="p-big">
                <div className="grid grid-cols-12 lg:gap-2 2xl:gap-6">
                  <div className="col-span-12 lg:col-span-8 lg:border-r lg:border-neutral-border-soft lg:pr-6">
                    {tabs}
                    <div className="mt-4 lg:hidden">{mobilePanel}</div>
                    <div className="mt-6">{children}</div>
                  </div>
                  <div className="hidden lg:block lg:col-span-4 lg:pl-4">
                    <div className="sticky top-6">{rightPanel}</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </main>

        {/* sticky Previous / Next footer, filled via portals */}
        <div className="fixed bottom-0 left-0 right-0 lg:left-[260px] z-40 border-t border-slate-100 bg-white shadow-[0_-1px_8px_rgba(0,0,0,0.06)]">
          <div className="w-full lg:px-big xl:px-xl">
            <div className="px-big">
              <div className="grid grid-cols-12 lg:gap-2 2xl:gap-6">
                <div
                  ref={setFooterEl}
                  className="col-span-12 lg:col-span-8 flex items-center justify-between py-3 lg:pr-6"
                />
                <div
                  ref={setSaveEl}
                  className="hidden lg:flex lg:col-span-4 items-center justify-end py-3 lg:pl-4"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </ProfileLayoutContext.Provider>
  );
}
