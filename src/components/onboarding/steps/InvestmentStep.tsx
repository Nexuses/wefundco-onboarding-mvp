"use client";

import { useMemo, useRef, useState } from "react";
import {
  BUSINESS_STAGES,
  FUNDING_STAGES,
  FY_YEARS,
  INVESTMENT_COUNT_OPTIONS,
  STARTUP_SECTORS,
  type OnboardingRole,
} from "@/lib/onboarding.config";
import { useOnboarding } from "@/lib/onboarding-store";
import { OnboardingFooter } from "../OnboardingFooter";
import { ValuationCalculatorModal } from "../ValuationCalculatorModal";
import {
  ChipToggle,
  FieldLabel,
  MultiSelectChips,
  SelectDropdown,
} from "../FormControls";

export function InvestmentStep({
  role,
  onBack,
  onNext,
}: {
  role: OnboardingRole;
  onBack: () => void;
  onNext: () => void;
}) {
  if (role === "investor") {
    return <InvestorInvestment onBack={onBack} onNext={onNext} />;
  }
  return <StartupInvestment onBack={onBack} onNext={onNext} />;
}

function StartupInvestment({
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
  const [monthlyActiveUsers, setMonthlyActiveUsers] = useState(
    state.monthlyActiveUsers || "",
  );
  const [revenueFigures, setRevenueFigures] = useState(
    state.revenueFigures || "",
  );
  const [notableMetrics, setNotableMetrics] = useState(
    state.notableMetrics || "",
  );
  const [pitchDeckName, setPitchDeckName] = useState(state.pitchDeckName || "");
  const pitchRef = useRef<HTMLInputElement>(null);
  const [valuationOpen, setValuationOpen] = useState(false);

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
        Investment Details
      </h2>
      <p className="mt-2 text-sm font-medium text-text-body leading-[22px]">
        These details make it easier for investors to find and connect with you.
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
              <CurrencyInput
                value={turnover}
                onChange={setTurnover}
                placeholder="Enter amount"
              />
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

        <FieldBlock label="Startup Valuation">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <CurrencyInput
              value={valuation}
              onChange={setValuation}
              placeholder="Enter valuation"
            />
            <button
              type="button"
              className="h-10 rounded-xs border border-primary text-primary bg-white text-sm"
              onClick={() => setValuationOpen(true)}
            >
              Calculate Valuation
            </button>
          </div>
        </FieldBlock>

        <FieldBlock label="Fundraising Goal" required>
          <CurrencyInput
            value={fundraisingGoal}
            onChange={setFundraisingGoal}
            placeholder="Enter fundraising goal"
          />
        </FieldBlock>

        <FieldBlock label="Monthly Active Users">
          <input
            value={monthlyActiveUsers}
            onChange={(e) =>
              setMonthlyActiveUsers(e.target.value.replace(/[^\d]/g, ""))
            }
            placeholder="Enter MAU"
            className="w-full rounded-xs border border-neutral-border-soft bg-white px-md py-sm text-sm outline-none focus:border-primary focus:ring-1 focus:ring-primary"
          />
        </FieldBlock>

        <FieldBlock label="Revenue figures">
          <CurrencyInput
            value={revenueFigures}
            onChange={setRevenueFigures}
            placeholder="Enter revenue"
          />
        </FieldBlock>

        <FieldBlock label="Notable Metrics/Milestones">
          <textarea
            value={notableMetrics}
            onChange={(e) => setNotableMetrics(e.target.value)}
            rows={4}
            placeholder="Enter notable metrics or milestones"
            className="w-full rounded-xs border border-neutral-border-soft bg-white px-md py-sm text-sm outline-none resize-none focus:border-primary focus:ring-1 focus:ring-primary"
          />
        </FieldBlock>

        <FieldBlock label="Pitch Deck">
          <button
            type="button"
            onClick={() => pitchRef.current?.click()}
            className="w-full border border-dashed border-neutral-border-soft rounded-lg px-5 py-4 bg-neutral-surface-Hover hover:border-primary text-left transition"
          >
            <div className="text-sm font-medium text-text-title">
              {pitchDeckName || "Drop PDF here or click to upload."}
            </div>
            <div className="mt-0.5 text-xs text-text-body">
              Only PDF files are accepted (max. 5MB)
            </div>
          </button>
          <input
            ref={pitchRef}
            type="file"
            accept=".pdf,.doc,.docx,.ppt,.pptx"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (!f) return;
              if (f.size > 5 * 1024 * 1024) {
                setPitchDeckName("");
                alert("Pitch deck must be 5MB or smaller.");
                return;
              }
              setPitchDeckName(f.name);
            }}
          />
          {pitchDeckName ? (
            <button
              type="button"
              className="mt-2 text-xs text-text-error"
              onClick={() => setPitchDeckName("")}
            >
              Remove pitch deck
            </button>
          ) : null}
        </FieldBlock>
      </div>

      <ValuationCalculatorModal
        open={valuationOpen}
        onClose={() => setValuationOpen(false)}
      />

      <OnboardingFooter
        showBack
        disableNext={!canContinue}
        onBack={onBack}
        onNext={() => {
          patch({
            fundingStage,
            turnover,
            turnoverYear,
            valuation,
            fundraisingGoal,
            monthlyActiveUsers,
            revenueFigures,
            notableMetrics,
            pitchDeckName: pitchDeckName || undefined,
          });
          onNext();
        }}
      />
    </div>
  );
}

function InvestorInvestment({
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
  const [startupStagePreference, setStartupStagePreference] = useState<
    string[]
  >(state.startupStagePreference || []);
  const [numberOfInvestments, setNumberOfInvestments] = useState(
    state.numberOfInvestments || "",
  );
  const [notableInvestments, setNotableInvestments] = useState(
    state.notableInvestments || "",
  );
  const [budgetMin, setBudgetMin] = useState(state.budgetMin ?? 2500000);
  const [budgetMax, setBudgetMax] = useState(state.budgetMax ?? 5000000);

  const canContinue = useMemo(
    () => investorStage.length > 0 && industryPreferences.length > 0,
    [investorStage, industryPreferences],
  );

  function toggleStage(s: string) {
    setInvestorStage((prev) =>
      prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s],
    );
  }

  function formatMoney(n: number) {
    if (n >= 1_000_000) return `$${(n / 1_000_000).toFixed(n % 1_000_000 === 0 ? 0 : 1)}M`;
    if (n >= 1_000) return `$${(n / 1_000).toFixed(0)}k`;
    return `$${n}`;
  }

  return (
    <div className="w-full max-w-[768px]">
      <h2 className="text-2xl font-semibold text-text-title tracking-[-0.48px]">
        Investment Details
      </h2>
      <p className="mt-2 text-sm font-medium text-text-body leading-[22px]">
        This helps founders understand your typical cheque size and the stages
        you prefer to invest in.
      </p>

      <div className="mt-8 flex flex-col gap-2xbig">
        <div>
          <FieldLabel required>Investor Stage</FieldLabel>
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
          <FieldLabel>Preferred Investment Ticket Size</FieldLabel>
          <div className="mt-3">
            <div className="flex justify-between text-xs font-medium text-text-body mb-2">
              <span>$25k</span>
              <span>$10M</span>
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
            <div className="mt-sm text-sm font-medium text-text-title">
              {formatMoney(Math.min(budgetMin, budgetMax))} -{" "}
              {formatMoney(Math.max(budgetMin, budgetMax))}
            </div>
          </div>
        </div>

        <div>
          <FieldLabel required>Industry Preferences</FieldLabel>
          <div className="mt-2">
            <MultiSelectChips
              options={STARTUP_SECTORS}
              values={industryPreferences}
              onChange={setIndustryPreferences}
              placeholder="Select industry preferences"
            />
          </div>
        </div>

        <div>
          <FieldLabel>Startup Stage Preference</FieldLabel>
          <div className="mt-2">
            <MultiSelectChips
              options={BUSINESS_STAGES}
              values={startupStagePreference}
              onChange={setStartupStagePreference}
              placeholder="Select startup stage preference"
            />
          </div>
        </div>

        <FieldBlock label="Number of Investments">
          <SelectDropdown
            value={numberOfInvestments}
            options={INVESTMENT_COUNT_OPTIONS}
            placeholder="Select number of investments"
            onChange={setNumberOfInvestments}
          />
        </FieldBlock>

        <FieldBlock label="Notable Investments">
          <textarea
            value={notableInvestments}
            onChange={(e) => setNotableInvestments(e.target.value)}
            rows={4}
            placeholder="Enter notable investments"
            className="w-full rounded-xs border border-neutral-border-soft bg-white px-md py-sm text-sm outline-none resize-none focus:border-primary focus:ring-1 focus:ring-primary"
          />
        </FieldBlock>
      </div>

      <OnboardingFooter
        showBack
        disableNext={!canContinue}
        onBack={onBack}
        onNext={() => {
          patch({
            investorStage,
            industryPreferences,
            startupStagePreference,
            numberOfInvestments: numberOfInvestments || undefined,
            notableInvestments: notableInvestments || undefined,
            budgetMin,
            budgetMax,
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

function CurrencyInput({
  value,
  onChange,
  placeholder,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
}) {
  return (
    <div className="flex flex-1 rounded-xs border border-neutral-border-soft overflow-hidden">
      <span className="px-md py-sm text-sm bg-neutral-surface-subtle border-r border-neutral-border-soft">
        $
      </span>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value.replace(/[^\d.]/g, ""))}
        placeholder={placeholder}
        className="flex-1 px-md py-sm text-sm outline-none"
      />
    </div>
  );
}
