"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { SECTION_LABELS, type SectionKey } from "@/lib/onboarding.config";

function TabIcon({ active }: { active: boolean }) {
  const color = active ? "#1895B2" : "#64758D";
  return (
    <svg
      className="block h-[13px] w-[13px] shrink-0"
      viewBox="0 0 13 13"
      fill="none"
      aria-hidden
    >
      <circle cx="6.5" cy="6.5" r="6" stroke={color} />
      <path
        d="M3.9 6.7l1.7 1.7 3.1-3.4"
        stroke={color}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Step tabs, same look and behaviour as ProfileTabs.vue in wefundco-frontend-main. */
export function ProfileTabs({
  steps,
  active,
  isLocked,
}: {
  steps: SectionKey[];
  active: SectionKey;
  isLocked: (key: SectionKey) => boolean;
}) {
  const refs = useRef<Record<string, HTMLElement | null>>({});

  useEffect(() => {
    refs.current[active]?.scrollIntoView({
      behavior: "smooth",
      block: "nearest",
      inline: "center",
    });
  }, [active]);

  return (
    <div className="flex gap-2 lg:gap-6 border-b border-neutral-border-soft pb-3 overflow-x-auto whitespace-nowrap lg:whitespace-normal [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      {steps.map((key) => {
        const isActive = key === active;
        const locked = isLocked(key);
        const cls = `relative flex shrink-0 items-center gap-2 text-sm px-2 lg:px-0 xl:px-1 font-medium ${
          isActive ? "text-primary" : "text-text-body"
        } ${locked ? "pointer-events-none opacity-50 cursor-not-allowed" : ""}`;
        const inner = (
          <>
            <TabIcon active={isActive} />
            <span>{SECTION_LABELS[key]}</span>
            {isActive ? (
              <span className="absolute -bottom-3 left-0 h-[3px] w-full bg-primary" />
            ) : null}
          </>
        );

        return locked ? (
          <span
            key={key}
            ref={(el) => {
              refs.current[key] = el;
            }}
            aria-disabled="true"
            className={cls}
          >
            {inner}
          </span>
        ) : (
          <Link
            key={key}
            href={`/dashboard/sections/${key}`}
            ref={(el) => {
              refs.current[key] = el;
            }}
            className={cls}
          >
            {inner}
          </Link>
        );
      })}
    </div>
  );
}
