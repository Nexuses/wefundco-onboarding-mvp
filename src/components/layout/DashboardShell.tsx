"use client";

import type { ReactNode } from "react";
import { Sidebar } from "./Sidebar";

/** Shared dashboard chrome: same sidebar on every hub page. */
export function DashboardShell({
  children,
  right,
}: {
  children: ReactNode;
  right?: ReactNode;
}) {
  return (
    <div className="flex min-h-screen bg-white">
      <Sidebar />
      <main className="min-w-0 flex-1">
        <div className="grid min-h-screen lg:grid-cols-[minmax(0,1fr)_350px]">
          <section className="border-r border-neutral-border-soft px-4 py-8 lg:px-8">
            {children}
          </section>
          <aside className="hidden bg-neutral-surface-Hover/40 px-6 py-8 lg:block">
            {right}
          </aside>
        </div>
      </main>
    </div>
  );
}
