"use client";

import { DashboardShell } from "@/components/layout/DashboardShell";
import { DEMO_EVENTS } from "@/lib/demo-hub";

export default function EventsPage() {
  return (
    <DashboardShell
      right={
        <div className="space-y-6">
          <div>
            <h3 className="text-sm font-semibold text-text-title">Trending</h3>
            <ul className="mt-3 space-y-2">
              {DEMO_EVENTS.filter((e) => e.trending).map((e) => (
                <li key={e.id} className="text-sm text-text-body">
                  {e.name}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="text-sm font-semibold text-text-title">Your events</h3>
            <p className="mt-2 text-xs text-text-muted">
              Demo - connect the live WeFundCo app for your registrations.
            </p>
          </div>
        </div>
      }
    >
      <div className="mb-6">
        <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-primary">
          Demo
        </p>
        <h1 className="mt-1 text-2xl font-semibold tracking-[-0.4px] text-text-title">
          Events
        </h1>
        <p className="mt-1 text-sm text-text-body">
          Discover workshops, pitch nights, and networking sessions curated for
          founders and investors.
        </p>
      </div>

      <div className="mb-4 flex gap-2 text-sm">
        {["For you", "Your Events", "Registered"].map((tab, i) => (
          <button
            key={tab}
            type="button"
            className={`rounded-xs px-md py-sm font-medium ${
              i === 0
                ? "bg-primary-surface-Soft text-primary"
                : "text-text-body hover:bg-neutral-surface-Hover"
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      <ul className="space-y-4">
        {DEMO_EVENTS.map((event) => (
          <li
            key={event.id}
            className="overflow-hidden rounded-xl border border-neutral-border-soft bg-white shadow-card"
          >
            <div className="flex flex-col sm:flex-row">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={event.image}
                alt=""
                className="h-40 w-full shrink-0 object-cover sm:h-auto sm:w-[160px]"
              />
              <div className="flex min-w-0 flex-1 flex-wrap items-start justify-between gap-3 p-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-base font-semibold text-text-title">
                      {event.name}
                    </h2>
                    {event.trending ? (
                      <span className="rounded-pill bg-[#FFF7E6] px-2 py-0.5 text-[10px] font-semibold text-[#B45309]">
                        Trending
                      </span>
                    ) : null}
                  </div>
                  <p className="mt-1 text-xs text-text-muted">
                    {event.dateLabel} · {event.time}
                  </p>
                  <p className="mt-2 text-sm text-text-body">{event.location}</p>
                  <p className="mt-1 text-xs text-text-muted">
                    {event.attendees} attendees · by {event.organizer}
                  </p>
                </div>
                <button
                  type="button"
                  className="rounded-xs border border-primary px-md py-sm text-sm font-medium text-primary"
                >
                  View
                </button>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </DashboardShell>
  );
}
