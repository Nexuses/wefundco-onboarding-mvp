"use client";

import { DashboardShell } from "@/components/layout/DashboardShell";
import { DEMO_FEEDS, DEMO_POPULAR } from "@/lib/demo-hub";

export default function FeedsPage() {
  return (
    <DashboardShell
      right={
        <div>
          <h3 className="text-sm font-semibold text-text-title">Popular posts</h3>
          <ul className="mt-4 space-y-4">
            {DEMO_POPULAR.map((p) => (
              <li key={p.id} className="rounded-xs border border-neutral-border-soft bg-white p-3">
                <p className="text-xs font-medium text-primary">{p.author}</p>
                <p className="mt-1 text-sm font-semibold text-text-title">{p.title}</p>
                <p className="mt-2 text-[11px] text-text-muted">{p.recommends} recommends</p>
              </li>
            ))}
          </ul>
        </div>
      }
    >
      <div className="mb-6">
        <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-primary">
          Demo
        </p>
        <h1 className="mt-1 text-2xl font-semibold tracking-[-0.4px] text-text-title">
          Feeds
        </h1>
        <p className="mt-1 text-sm text-text-body">
          Discover trending discussions, share updates, and engage with your
          network in one place.
        </p>
      </div>

      <div className="mb-4 flex flex-wrap gap-2">
        <button
          type="button"
          className="rounded-xs bg-primary px-md py-sm text-sm font-medium text-white"
        >
          Start writing
        </button>
        <button
          type="button"
          className="rounded-xs border border-neutral-border-soft px-md py-sm text-sm font-medium text-text-title"
        >
          Photo
        </button>
        <button
          type="button"
          className="rounded-xs border border-neutral-border-soft px-md py-sm text-sm font-medium text-text-title"
        >
          Video
        </button>
      </div>

      <ul className="space-y-4">
        {DEMO_FEEDS.map((feed) => (
          <li
            key={feed.id}
            className="rounded-xl border border-neutral-border-soft bg-white p-4 shadow-card"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary-surface-subtle text-sm font-semibold text-primary">
                {feed.author.charAt(0)}
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-sm font-semibold text-text-title">
                    {feed.author}
                  </p>
                  {feed.verified ? (
                    <span className="text-[10px] font-semibold text-[#10B981]">
                      Verified
                    </span>
                  ) : null}
                </div>
                <p className="text-xs text-text-muted">
                  {feed.role} · {feed.timestamp}
                </p>
              </div>
            </div>
            <p className="mt-3 text-sm leading-6 text-text-body">{feed.content}</p>
            <div className="mt-4 flex flex-wrap gap-4 text-xs font-medium text-text-muted">
              <span>{feed.recommends} recommends</span>
              <span>{feed.reposts} reposts</span>
              <span>{feed.shares} shares</span>
            </div>
          </li>
        ))}
      </ul>
    </DashboardShell>
  );
}
