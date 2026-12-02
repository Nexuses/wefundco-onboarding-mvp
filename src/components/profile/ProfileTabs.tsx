"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { SECTION_LABELS, type SectionKey } from "@/lib/onboarding.config";

function StepMark({
  index,
  active,
  done,
  locked,
}: {
  index: number;
  active: boolean;
  done: boolean;
  locked: boolean;
}) {
  if (done && !active) {
    return (
      <span
        className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-[#10B981] text-white"
        aria-hidden
      >
        <svg width="10" height="10" viewBox="0 0 12 12" fill="none">
          <path
            d="M2.5 6.2 4.8 8.5 9.5 3.5"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
    );
  }

  if (active) {
    return (
      <span
        className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-primary text-[10px] font-semibold text-white"
        aria-hidden
      >
        {index}
      </span>
    );
  }

  return (
    <span
      className={`grid h-5 w-5 shrink-0 place-items-center rounded-full border text-[10px] font-semibold ${
        locked
          ? "border-neutral-border-soft bg-neutral-surface-subtle text-text-muted"
          : "border-neutral-border-subtle bg-white text-text-body"
      }`}
      aria-hidden
    >
      {index}
    </span>
  );
}

/** Profile section stepper - done / active / upcoming / locked. */
export function ProfileTabs({
  steps,
  active,
  isLocked,
  isDone,
}: {
  steps: SectionKey[];
  active: SectionKey;
  isLocked: (key: SectionKey) => boolean;
  isDone: (key: SectionKey) => boolean;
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
    <div className="-mx-1 overflow-x-auto px-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      <div className="flex min-w-min items-stretch gap-1 border-b border-neutral-border-soft">
        {steps.map((key, i) => {
          const isActive = key === active;
          const locked = isLocked(key);
          const done = isDone(key);
          const cls = [
            "relative flex shrink-0 items-center gap-2 px-3 pb-3 pt-1 text-sm transition",
            isActive
              ? "font-semibold text-primary"
              : done
                ? "font-medium text-text-title"
                : "font-medium text-text-body",
            locked ? "cursor-not-allowed opacity-45" : "hover:text-primary",
          ].join(" ");

          const inner = (
            <>
              <StepMark
                index={i + 1}
                active={isActive}
                done={done}
                locked={locked}
              />
              <span>{SECTION_LABELS[key]}</span>
              {isActive ? (
                <span className="absolute bottom-0 left-2 right-2 h-[3px] rounded-t-full bg-primary" />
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
              title="Save Company Details to unlock"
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
              aria-current={isActive ? "page" : undefined}
            >
              {inner}
            </Link>
          );
        })}
      </div>
    </div>
  );
}
