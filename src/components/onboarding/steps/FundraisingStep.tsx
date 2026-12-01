"use client";

import { useMemo, useState } from "react";
import { FUNDING_STAGES } from "@/lib/onboarding.config";
import { useOnboarding } from "@/lib/onboarding-store";
import { OnboardingFooter } from "../OnboardingFooter";
import { FieldLabel, SelectDropdown } from "../FormControls";

const FY_YEARS = ["FY 2023", "FY 2024", "FY 2025", "FY 2026"];

export function FundraisingStep({
  onBack,
  onNext,
}: {
  onBack: () => void;
  onNext: () => void;
}) {
  const { state, patch } = useOnboarding();
  const [fundingStage, setFundingStage] = useState(state.fundingStage || "");
  const [turnover, setTurnover] = useState(state.turnover || "");
  const [turnoverYear, setTurnoverYear] = useState(state.turnoverYear || "");
  const [valuation, setValuation] = useState(state.valuation || "");
  const [fundraisingGoal, setFundraisingGoal] = useState(
    state.fundraisingGoal || "",
  );

  const early = fundingStage === "Early Stage";
  const canContinue = useMemo(() => {
    if (!fundingStage) return false;
    if (!early && (!turnover || Number(turnover) <= 0 || !turnoverYear))
      return false;
    if (!fundraisingGoal || Number(fundraisingGoal) <= 0) return false;
    if (valuation && Number(valuation) <= 0) return false;
    return true;
  }, [fundingStage, early, turnover, turnoverYear, fundraisingGoal, valuation]);

  return (
    <div className="w-full max-w-[768px]">
      <h2 className="text-2xl font-semibold text-text-title tracking-[-0.48px]">
        Your Fundraising Info
      </h2>
      <p className="mt-2 text-sm font-medium text-text-body leading-[22px]">
        These information make it easier for the investors to find and connect
        with you.
      </p>

      <div className="mt-8 flex flex-col gap-2xbig">
        <FieldBlock label="Funding Stage" required>
          <SelectDropdown
            value={fundingStage}
            options={FUNDING_STAGES}
            placeholder="Select funding stage"
            onChange={setFundingStage}
          />
        </FieldBlock>

        {!early ? (
          <FieldBlock label="Turnover" required>
            <div className="flex gap-sm">
              <div className="flex flex-1 rounded-xs border border-neutral-border-soft overflow-hidden">
                <span className="px-md py-sm text-sm bg-neutral-surface-subtle border-r border-neutral-border-soft">
                  ₹
                </span>
                <input
                  value={turnover}
                  onChange={(e) =>
                    setTurnover(e.target.value.replace(/[^\d.]/g, ""))
                  }
                  placeholder="Enter turnover"
                  className="flex-1 px-md py-sm text-sm outline-none"
                />
              </div>
              <div className="w-40">
                <SelectDropdown
                  value={turnoverYear}
                  options={FY_YEARS}
                  placeholder="Select FY"
                  onChange={setTurnoverYear}
                />
              </div>
            </div>
          </FieldBlock>
        ) : null}

        <FieldBlock label="Valuation">
          <div className="flex rounded-xs border border-neutral-border-soft overflow-hidden">
            <span className="px-md py-sm text-sm bg-neutral-surface-subtle border-r border-neutral-border-soft">
              ₹
            </span>
            <input
              value={valuation}
              onChange={(e) =>
                setValuation(e.target.value.replace(/[^\d.]/g, ""))
              }
              placeholder="Enter valuation"
              className="flex-1 px-md py-sm text-sm outline-none"
            />
          </div>
        </FieldBlock>

        <FieldBlock label="Fundraising Goal" required>
          <div className="flex rounded-xs border border-neutral-border-soft overflow-hidden">
            <span className="px-md py-sm text-sm bg-neutral-surface-subtle border-r border-neutral-border-soft">
              ₹
            </span>
            <input
              value={fundraisingGoal}
              onChange={(e) =>
                setFundraisingGoal(e.target.value.replace(/[^\d.]/g, ""))
              }
              placeholder="Enter fundraising goal"
              className="flex-1 px-md py-sm text-sm outline-none"
            />
          </div>
        </FieldBlock>
      </div>

      <OnboardingFooter
        showBack
        nextLabel="Save & Submit"
        disableNext={!canContinue}
        onBack={onBack}
        onNext={() => {
          patch({
            fundingStage,
            turnover,
            turnoverYear,
            valuation,
            fundraisingGoal,
          });
          onNext();
        }}
      />
    </div>
  );
}

function FieldBlock({
  label,
  required,
  children,
}: {
  label: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div>
      <FieldLabel required={required}>{label}</FieldLabel>
      <div className="mt-1">{children}</div>
    </div>
  );
}
