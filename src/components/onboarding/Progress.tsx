"use client";

import type { OnboardingStep } from "@/lib/types";

const STEPS: { id: OnboardingStep; label: string }[] = [
  { id: "find", label: "Find" },
  { id: "confirm", label: "Confirm" },
  { id: "verify", label: "Verify" },
  { id: "details", label: "Details" },
];

function stepIndex(step: OnboardingStep): number {
  if (step === "claim") return 2;
  if (step === "done") return 4;
  const i = STEPS.findIndex((s) => s.id === step);
  return i < 0 ? 0 : i;
}

export function Progress({ step }: { step: OnboardingStep }) {
  const current = stepIndex(step);

  return (
    <ol className="flex items-center gap-2 sm:gap-3" aria-label="Onboarding progress">
      {STEPS.map((s, i) => {
        const done = i < current;
        const active = i === current;
        return (
          <li key={s.id} className="flex items-center gap-2 sm:gap-3">
            <div className="flex items-center gap-2">
              <span
                className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold transition-colors ${
                  done
                    ? "bg-[var(--success)] text-white"
                    : active
                      ? "bg-[var(--brand)] text-white"
                      : "bg-white text-[var(--ink-faint)] border border-[var(--border)]"
                }`}
              >
                {done ? "✓" : i + 1}
              </span>
              <span
                className={`hidden text-xs font-medium sm:inline ${
                  active || done ? "text-[var(--ink)]" : "text-[var(--ink-faint)]"
                }`}
              >
                {s.label}
              </span>
            </div>
            {i < STEPS.length - 1 ? (
              <span
                className={`h-px w-4 sm:w-8 ${
                  done ? "bg-[var(--success)]" : "bg-[var(--border)]"
                }`}
              />
            ) : null}
          </li>
        );
      })}
    </ol>
  );
}
