"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { SidebarUserCard } from "./SidebarUserCard";

const NAV = [
  { href: "/dashboard", label: "Home" },
  { href: "/dashboard/feeds", label: "Feeds" },
  { href: "/dashboard/events", label: "Events" },
  { href: "/dashboard/publications", label: "Publications" },
  { href: "/dashboard/messages", label: "Messages" },
];

/** Same sidebar chrome on dashboard, profile, and demo section pages. */
export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="sticky top-0 z-50 hidden h-screen w-[260px] shrink-0 flex-col border-r border-neutral-border-soft bg-[#FFFFFF] lg:flex">
      <div className="flex min-h-0 flex-1 flex-col overflow-y-auto bg-[#FFFFFF] px-4 pt-6">
        <Link href="/dashboard" className="mb-8 inline-flex shrink-0">
          <Image
            src="/images/WeFundCoLogo.svg"
            alt="WeFundCo"
            width={168}
            height={43}
            className="h-[43px] w-auto"
          />
        </Link>

        <nav className="flex flex-col gap-1 pb-4">
          {NAV.map((item) => {
            const active =
              item.href === "/dashboard"
                ? pathname === "/dashboard"
                : pathname === item.href || pathname.startsWith(`${item.href}/`);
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
      </div>

      <div className="relative z-50 flex h-[72px] shrink-0 items-center border-t border-neutral-border-soft bg-[#FFFFFF] px-4">
        <SidebarUserCard />
      </div>
    </aside>
  );
}
