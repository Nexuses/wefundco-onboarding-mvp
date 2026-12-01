"use client";

import { useState } from "react";
import { LOOKING_FOR_OPTIONS } from "@/lib/onboarding.config";
import { useOnboarding } from "@/lib/onboarding-store";
import { OnboardingFooter } from "../OnboardingFooter";
import { ChipToggle } from "../FormControls";

export function LookingForStep({
  onBack,
  onNext,
}: {
  onBack: () => void;
  onNext: () => void;
}) {
  const { state, patch } = useOnboarding();
  const [selected, setSelected] = useState<string[]>(state.lookingFor || []);

  function toggle(key: string) {
    setSelected((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key],
    );
  }

  return (
    <div className="w-full max-w-[768px]">
      <h2 className="text-2xl font-semibold text-text-title tracking-[-0.48px]">
        What Are You Looking For?
      </h2>
      <p className="mt-2 text-sm font-medium text-text-body leading-[22px]">
        Select who you&apos;d like to connect with &amp; we&apos;ll personalise
        your feed with the right opportunities.
      </p>

      <div className="mt-8 flex flex-wrap gap-3">
        {LOOKING_FOR_OPTIONS.map((opt) => (
          <ChipToggle
            key={opt.key}
            label={opt.label}
            selected={selected.includes(opt.key)}
            onToggle={() => toggle(opt.key)}
            onRemove={() => toggle(opt.key)}
          />
        ))}
      </div>

      <OnboardingFooter
        showBack
        disableNext={selected.length === 0}
        onBack={onBack}
        onNext={() => {
          patch({ lookingFor: selected });
          onNext();
        }}
      />
    </div>
  );
}
