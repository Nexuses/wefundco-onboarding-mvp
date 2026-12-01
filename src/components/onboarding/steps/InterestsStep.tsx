"use client";

import { useState } from "react";
import {
  INTEREST_OPTIONS,
  interestLabel,
} from "@/lib/onboarding.config";
import { useOnboarding } from "@/lib/onboarding-store";
import { OnboardingFooter } from "../OnboardingFooter";
import { ChipToggle } from "../FormControls";

export function InterestsStep({
  onBack,
  onNext,
}: {
  onBack: () => void;
  onNext: () => void;
}) {
  const { state, patch } = useOnboarding();
  const [selected, setSelected] = useState<string[]>(
    state.interests || state.lookingFor || [],
  );

  function toggle(key: string) {
    setSelected((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key],
    );
  }

  return (
    <div className="w-full max-w-[768px]">
      <h2 className="text-2xl font-semibold text-text-title tracking-[-0.48px]">
        Interests
      </h2>
      <p className="mt-2 text-sm font-medium text-text-body leading-[22px]">
        Select who you&apos;d like to connect with &amp; we&apos;ll personalise
        your feed with the right opportunities.
      </p>

      <div className="mt-8 flex flex-wrap gap-3">
        {INTEREST_OPTIONS.map((key) => (
          <ChipToggle
            key={key}
            label={interestLabel(key)}
            selected={selected.includes(key)}
            onToggle={() => toggle(key)}
            onRemove={() => toggle(key)}
          />
        ))}
      </div>

      <OnboardingFooter
        showBack
        nextLabel="Save & Submit"
        disableNext={selected.length === 0}
        onBack={onBack}
        onNext={() => {
          patch({ interests: selected, lookingFor: selected });
          onNext();
        }}
      />
    </div>
  );
}
