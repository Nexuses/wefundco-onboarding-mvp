"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useOnboarding } from "@/lib/onboarding-store";

const NAV = [
  { href: "/dashboard", label: "Home" },
  { href: "/dashboard#feeds", label: "Feeds" },
  { href: "/dashboard#events", label: "Events" },
  { href: "/dashboard#publications", label: "Publications" },
  { href: "/dashboard#messages", label: "Messages" },
];

export function Sidebar() {
  const pathname = usePathname();
  const { state, displayName } = useOnboarding();

  return (
    <aside className="hidden lg:flex w-[260px] shrink-0 flex-col border-r border-neutral-border-soft bg-white min-h-screen px-4 py-6">
      <Image
        src="/images/WeFundCoLogo.svg"
        alt="WeFundCo"
        width={140}
        height={36}
        className="mb-8"
      />
      <nav className="flex flex-col gap-1 flex-1">
        {NAV.map((item) => {
          const active = item.href === "/dashboard" && pathname === "/dashboard";
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`rounded-xs px-md py-sm text-sm font-medium transition ${
                active
                  ? "bg-primary-surface-Soft text-primary"
                  : "text-text-sub_title hover:bg-neutral-surface-Hover"
              }`}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto border-t border-neutral-border-soft pt-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-primary-surface-subtle text-primary flex items-center justify-center font-semibold">
            {displayName.charAt(0)}
          </div>
          <div className="min-w-0">
            <div className="text-sm font-semibold text-text-title truncate">
              {state.companyName || state.entityName || displayName}
            </div>
            <div className="text-xs text-text-muted capitalize">
              {state.role || "member"} · Demo
            </div>
          </div>
        </div>
        {state.gstVerified ? (
          <div className="mt-3 inline-flex items-center gap-1 rounded-pill bg-[#E8F8F1] px-3 py-1 text-xs font-semibold text-[#10B981]">
            ✓ GST-verified
          </div>
        ) : state.gstin ? (
          <div className="mt-3 text-xs text-text-body">
            Reminder: verify GST anytime from your profile.
          </div>
        ) : null}
        <Link
          href="/onboarding/start"
          className="mt-4 block text-xs font-medium text-primary"
        >
          Restart onboarding (demo)
        </Link>
      </div>
    </aside>
  );
}
