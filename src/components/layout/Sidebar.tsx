"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { SidebarUserCard } from "./SidebarUserCard";

const NAV = [
  { href: "/dashboard", label: "Home" },
  { href: "/dashboard#feeds", label: "Feeds" },
  { href: "/dashboard#events", label: "Events" },
  { href: "/dashboard#publications", label: "Publications" },
  { href: "/dashboard#messages", label: "Messages" },
];

export function Sidebar() {
  const pathname = usePathname();
  const inProfileShell = pathname.startsWith("/dashboard/sections");

  return (
    <aside
      className={`sticky top-0 hidden h-screen w-[260px] shrink-0 flex-col overflow-y-auto border-r border-neutral-border-soft bg-white px-4 pt-6 lg:flex ${
        inProfileShell ? "pb-[88px]" : "pb-6"
      }`}
    >
      <Image
        src="/images/WeFundCoLogo.svg"
        alt="WeFundCo"
        width={140}
        height={36}
        className="mb-8"
      />
      <nav className="flex flex-1 flex-col gap-1">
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

      {/* On profile pages the user chip lives in the sticky footer box below */}
      {!inProfileShell ? <SidebarUserCard /> : null}
    </aside>
  );
}
