"use client";

import Link from "next/link";
import { useOnboarding } from "@/lib/onboarding-store";

function GstBadge() {
  return (
    <span className="inline-flex items-center gap-1 rounded-pill bg-[#E8F8F1] px-2 py-0.5 text-[10px] font-semibold text-[#10B981]">
      <svg width="10" height="10" viewBox="0 0 12 12" fill="none" aria-hidden>
        <path
          d="M2.5 6.2 4.8 8.5 9.5 3.5"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      GST-verified
    </span>
  );
}

/** Compact account chip used in the sidebar and profile footer. */
export function SidebarUserCard({ compact = false }: { compact?: boolean }) {
  const { state, displayName } = useOnboarding();
  const title = state.companyName || state.entityName || displayName;

  if (compact) {
    return (
      <div className="flex w-full min-w-0 items-center gap-2.5">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary-surface-subtle text-sm font-semibold text-primary">
          {displayName.charAt(0)}
        </div>
        <div className="min-w-0 flex-1">
          <div className="truncate text-sm font-semibold leading-5 text-text-title">
            {title}
          </div>
          <div className="mt-0.5 flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] capitalize text-text-muted">
              {state.role || "member"} · Demo
            </span>
            {state.gstVerified ? <GstBadge /> : null}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mt-auto border-t border-neutral-border-soft pt-4">
      <div className="flex items-center gap-3">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary-surface-subtle text-sm font-semibold text-primary">
          {displayName.charAt(0)}
        </div>
        <div className="min-w-0">
          <div className="truncate text-sm font-semibold text-text-title">
            {title}
          </div>
          <div className="mt-0.5 flex flex-wrap items-center gap-1.5">
            <span className="text-xs capitalize text-text-muted">
              {state.role || "member"} · Demo
            </span>
            {state.gstVerified ? <GstBadge /> : null}
          </div>
        </div>
      </div>

      <Link
        href="/onboarding/start"
        className="mt-3 block text-xs font-medium text-primary"
      >
        Restart onboarding (demo)
      </Link>
    </div>
  );
}
