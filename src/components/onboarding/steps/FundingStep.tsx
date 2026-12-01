"use client";

import { useMemo, useState } from "react";
import { FUNDING_STAGES, STARTUP_SECTORS } from "@/lib/onboarding.config";
import { useOnboarding } from "@/lib/onboarding-store";
import { OnboardingFooter } from "../OnboardingFooter";
import { ChipToggle, FieldLabel, MultiSelectChips } from "../FormControls";

export function FundingStep({
  onBack,
  onNext,
}: {
  onBack: () => void;
  onNext: () => void;
}) {
  const { state, patch } = useOnboarding();
  const [investorStage, setInvestorStage] = useState<string[]>(
    state.investorStage || [],
  );
  const [industryPreferences, setIndustryPreferences] = useState<string[]>(
    state.industryPreferences || [],
  );
  const [budgetMin, setBudgetMin] = useState(state.budgetMin ?? 25000);
  const [budgetMax, setBudgetMax] = useState(state.budgetMax ?? 500000);

  const canContinue = useMemo(
    () => investorStage.length > 0 && industryPreferences.length > 0,
    [investorStage, industryPreferences],
  );

  function toggleStage(s: string) {
    setInvestorStage((prev) =>
      prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s],
    );
  }

  return (
    <div className="w-full max-w-[768px]">
      <h2 className="text-2xl font-semibold text-text-title tracking-[-0.48px]">
        Your Funding Info
      </h2>
      <p className="mt-2 text-sm font-medium text-text-body leading-[22px]">
        This helps founders understand your typical cheque size and the stages
        you prefer to invest in.
      </p>

      <div className="mt-8 flex flex-col gap-2xbig">
        <div>
          <FieldLabel required>Stage of the Investor</FieldLabel>
          <div className="mt-2 flex flex-wrap gap-2">
            {FUNDING_STAGES.map((s) => (
              <ChipToggle
                key={s}
                label={s}
                selected={investorStage.includes(s)}
                onToggle={() => toggleStage(s)}
                onRemove={() => toggleStage(s)}
              />
            ))}
          </div>
        </div>

        <div>
          <FieldLabel required>Industry Preferences</FieldLabel>
          <div className="mt-2">
            <MultiSelectChips
              options={STARTUP_SECTORS}
              values={industryPreferences}
              onChange={setIndustryPreferences}
              placeholder="Select industries"
            />
          </div>
        </div>

        <div>
          <FieldLabel>Preferred Investment Ticket Size</FieldLabel>
          <div className="mt-3">
            <div className="flex justify-between text-sm text-text-body mb-2">
              <span>${(budgetMin / 1000).toFixed(0)}k</span>
              <span>${(budgetMax / 1000).toFixed(0)}k</span>
            </div>
            <input
              type="range"
              min={25000}
              max={10000000}
              step={5000}
              value={budgetMin}
              onChange={(e) => {
                const v = Number(e.target.value);
                setBudgetMin(Math.min(v, budgetMax - 5000));
              }}
              className="w-full accent-primary"
            />
            <input
              type="range"
              min={25000}
              max={10000000}
              step={5000}
              value={budgetMax}
              onChange={(e) => {
                const v = Number(e.target.value);
                setBudgetMax(Math.max(v, budgetMin + 5000));
              }}
              className="w-full accent-primary mt-2"
            />
            <div
              className="h-1.5 rounded-full mt-2"
              style={{ background: "#e1e6ed" }}
            >
              <div
                className="h-1.5 rounded-full bg-primary"
                style={{
                  marginLeft: `${((budgetMin - 25000) / (10000000 - 25000)) * 100}%`,
                  width: `${((budgetMax - budgetMin) / (10000000 - 25000)) * 100}%`,
                }}
              />
            </div>
          </div>
        </div>
      </div>

      <OnboardingFooter
        showBack
        nextLabel="Save & Submit"
        disableNext={!canContinue}
        onBack={onBack}
        onNext={() => {
          patch({
            investorStage,
            industryPreferences,
            budgetMin,
            budgetMax,
          });
          onNext();
        }}
      />
    </div>
  );
}
