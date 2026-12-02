"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { BUSINESS_STAGES, STARTUP_SECTORS } from "@/lib/onboarding.config";
import { SelectDropdown } from "./FormControls";

// Demo-only score (1-10). The real calculation runs on the WeFundCo backend
// (saveStartupValuationCalculator in the Nuxt app), which this MVP does not call.
const STAGE_SCORE: Record<string, number> = {
  Idea: 3,
  MVP: 5,
  Revenue: 7,
  Scaling: 9,
};

const SECTOR_BONUS: Record<string, number> = {
  FinTech: 1,
  SaaS: 1,
  "AI / ML": 1,
};

export function estimateScore(stage: string, sector: string): number {
  const base = STAGE_SCORE[stage] ?? 1;
  const bonus = SECTOR_BONUS[sector] ?? 0;
  return Math.min(10, Math.max(1, base + bonus));
}

export function ValuationCalculatorModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const [stage, setStage] = useState("");
  const [industry, setIndustry] = useState("");
  const [errors, setErrors] = useState<{ stage?: string; industry?: string }>({});
  const [score, setScore] = useState<number | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  if (!open) return null;

  function calculate() {
    const next: { stage?: string; industry?: string } = {};
    if (!stage) next.stage = "Please select business stage";
    if (!industry) next.industry = "Please select industry";
    setErrors(next);
    if (next.stage || next.industry) {
      setScore(null);
      return;
    }
    setScore(estimateScore(stage, industry));
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="valuation-title"
    >
      <div className="absolute inset-0" onClick={onClose} aria-hidden="true" />
      <div className="relative w-full max-w-[980px] max-h-[90vh] overflow-y-auto rounded-lg bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-neutral-border-soft px-6 py-6">
          <div>
            <h2 id="valuation-title" className="text-xl font-semibold text-text-title">
              Startup Valuation Calculator
            </h2>
            <p className="mt-1 text-xs text-text-body">
              Add your valuation to build investor trust and improve match accuracy
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="p-2 rounded-md text-text-title hover:bg-gray-100"
          >
            ✕
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12">
          <div className="md:col-span-7 px-6 py-6 border-b md:border-b-0 md:border-r border-neutral-border-soft">
            <div>
              <div className="flex items-center gap-2">
                <p className="text-sm text-text-title">Business Stage</p>
                <span className="text-xs text-text-body">(Select any 1)</span>
              </div>
              <div className="mt-3 flex flex-wrap gap-3">
                {BUSINESS_STAGES.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => {
                      setStage(opt);
                      setErrors((e) => ({ ...e, stage: undefined }));
                    }}
                    className={`h-7 px-3 rounded-full border text-sm ${
                      stage === opt
                        ? "border-primary font-medium text-primary bg-primary/10"
                        : "border-neutral-border-soft bg-[#F0F2F5] text-text-title hover:border-primary"
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
              {errors.stage ? (
                <p className="mt-1 text-xs text-red-500">{errors.stage}</p>
              ) : null}
            </div>

            <div className="mt-6 max-w-[260px]">
              <p className="text-sm text-text-title mb-1">Industry</p>
              <SelectDropdown
                value={industry}
                options={STARTUP_SECTORS}
                placeholder="Select industry"
                onChange={(v) => {
                  setIndustry(v);
                  setErrors((e) => ({ ...e, industry: undefined }));
                }}
                error={errors.industry}
              />
            </div>

            <button
              type="button"
              onClick={calculate}
              className="mt-8 h-10 w-full md:w-[170px] rounded-xs bg-primary px-4 text-sm font-medium text-white hover:opacity-95"
            >
              Calculate Valuation
            </button>
          </div>

          <div className="md:col-span-5 p-6">
            <div className="rounded-lg bg-[#EDF4FF] px-6 py-8">
              <p className="text-center text-xs font-medium tracking-wide text-text-body">
                ESTIMATED VALUATION
              </p>
              <div className="mt-6 flex items-center justify-center">
                <Image
                  src={
                    score === null
                      ? "/images/valuation-calculator/valuation-placeholder.svg"
                      : `/images/valuation-calculator/score-${score}.svg`
                  }
                  alt={score === null ? "" : `Valuation score ${score} out of 10`}
                  width={240}
                  height={150}
                  className="h-auto w-full max-w-[240px]"
                />
              </div>
              {score === null ? (
                <p className="mt-6 text-center text-sm text-text-title">
                  Enter your details and click &lsquo;Calculate&rsquo; to see the valuation.
                </p>
              ) : null}
            </div>
            <p className="mt-4 flex gap-2 text-[10px] leading-4 text-[#64758D]">
              This valuation is indicative and based solely on inputs provided by
              the startup. Actual valuation may vary depending on investor interest,
              due diligence findings, market conditions, and negotiation outcomes.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
