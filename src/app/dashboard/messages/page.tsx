"use client";

import { useState } from "react";
import { Sidebar } from "@/components/layout/Sidebar";
import { DEMO_CONVERSATIONS } from "@/lib/demo-hub";

export default function MessagesPage() {
  const [activeId, setActiveId] = useState(DEMO_CONVERSATIONS[0]?.id ?? "");
  const active =
    DEMO_CONVERSATIONS.find((c) => c.id === activeId) ?? DEMO_CONVERSATIONS[0];

  return (
    <div className="flex min-h-screen bg-white">
      <Sidebar />
      <main className="flex min-w-0 flex-1">
        <aside className="flex w-full max-w-[320px] flex-col border-r border-neutral-border-soft">
          <div className="border-b border-neutral-border-soft px-4 py-5">
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-primary">
              Demo
            </p>
            <h1 className="mt-1 text-xl font-semibold text-text-title">
              Messages
            </h1>
          </div>
          <ul className="flex-1 overflow-y-auto">
            {DEMO_CONVERSATIONS.map((c) => (
              <li key={c.id}>
                <button
                  type="button"
                  onClick={() => setActiveId(c.id)}
                  className={`flex w-full items-center gap-3 px-4 py-3 text-left transition ${
                    c.id === activeId
                      ? "bg-primary-surface-Soft"
                      : "hover:bg-neutral-surface-Hover"
                  }`}
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary-surface-subtle text-xs font-semibold text-primary">
                    {c.initials}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate text-sm font-semibold text-text-title">
                        {c.name}
                      </p>
                      <span className="text-[11px] text-text-muted">
                        {c.lastSeen}
                      </span>
                    </div>
                    <p className="truncate text-xs text-text-body">
                      {c.lastMessage}
                    </p>
                  </div>
                  {c.unread > 0 ? (
                    <span className="grid h-5 min-w-5 place-items-center rounded-full bg-primary px-1 text-[10px] font-semibold text-white">
                      {c.unread}
                    </span>
                  ) : null}
                </button>
              </li>
            ))}
          </ul>
        </aside>

        <section className="flex min-w-0 flex-1 flex-col">
          {active ? (
            <>
              <header className="flex items-center gap-3 border-b border-neutral-border-soft px-5 py-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary-surface-subtle text-xs font-semibold text-primary">
                  {active.initials}
                </div>
                <div>
                  <p className="text-sm font-semibold text-text-title">
                    {active.name}
                  </p>
                  <p className="text-xs text-text-muted">{active.status}</p>
                </div>
              </header>
              <div className="flex-1 space-y-3 overflow-y-auto px-5 py-6">
                {active.messages.map((m, i) => (
                  <div
                    key={`${active.id}-${i}`}
                    className={`flex ${m.from === "me" ? "justify-end" : "justify-start"}`}
                  >
                    <div
                      className={`max-w-[75%] rounded-xl px-3 py-2 text-sm ${
                        m.from === "me"
                          ? "bg-primary text-white"
                          : "bg-neutral-surface-subtle text-text-title"
                      }`}
                    >
                      <p>{m.text}</p>
                      <p
                        className={`mt-1 text-[10px] ${
                          m.from === "me" ? "text-white/80" : "text-text-muted"
                        }`}
                      >
                        {m.time}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
              <div className="border-t border-neutral-border-soft px-5 py-3">
                <input
                  type="text"
                  placeholder="Write a message (demo)"
                  className="h-11 w-full rounded-xs border border-neutral-border-soft px-md text-sm outline-none focus:border-primary"
                />
              </div>
            </>
          ) : (
            <div className="grid flex-1 place-items-center text-sm text-text-muted">
              Select a conversation
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
