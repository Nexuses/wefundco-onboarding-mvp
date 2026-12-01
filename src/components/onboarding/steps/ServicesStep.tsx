"use client";

import { useMemo, useState } from "react";
import { STARTUP_SECTORS } from "@/lib/onboarding.config";
import { useOnboarding } from "@/lib/onboarding-store";
import { OnboardingFooter } from "../OnboardingFooter";
import { FieldLabel, MultiSelectChips } from "../FormControls";

const SERVICE_SUGGESTIONS = [
  "Legal advisory",
  "Bookkeeping",
  "Digital marketing",
  "Product design",
  "Cloud engineering",
  "Fundraising support",
  "HR consulting",
];

export function ServicesStep({
  onBack,
  onNext,
}: {
  onBack: () => void;
  onNext: () => void;
}) {
  const { state, patch } = useOnboarding();
  const [startingFee, setStartingFee] = useState(state.startingFee || "");
  const [portfolioLink, setPortfolioLink] = useState(state.portfolioLink || "");
  const [industries, setIndustries] = useState<string[]>(state.industries || []);
  const [services, setServices] = useState<string[]>(state.services || []);
  const [serviceQuery, setServiceQuery] = useState("");

  const canContinue = useMemo(
    () =>
      !!startingFee &&
      Number(startingFee) > 0 &&
      !!portfolioLink.trim() &&
      industries.length > 0 &&
      services.length > 0,
    [startingFee, portfolioLink, industries, services],
  );

  function addService(s: string) {
    const v = s.trim();
    if (!v || services.includes(v)) return;
    setServices([...services, v]);
    setServiceQuery("");
  }

  const filtered = SERVICE_SUGGESTIONS.filter(
    (s) =>
      s.toLowerCase().includes(serviceQuery.toLowerCase()) &&
      !services.includes(s),
  );

  return (
    <div className="w-full max-w-[768px]">
      <h2 className="text-2xl font-semibold text-text-title tracking-[-0.48px]">
        What Services Info?
      </h2>
      <p className="mt-2 text-sm font-medium text-text-body leading-[22px]">
        This shows the services you offer so startups and investors can find
        you.
      </p>

      <div className="mt-8 flex flex-col gap-2xbig">
        <div>
          <FieldLabel required>Starting Fee</FieldLabel>
          <div className="mt-1 flex rounded-xs border border-neutral-border-soft overflow-hidden">
            <span className="px-md py-sm text-sm bg-neutral-surface-subtle border-r border-neutral-border-soft">
              ₹
            </span>
            <input
              value={startingFee}
              onChange={(e) =>
                setStartingFee(e.target.value.replace(/[^\d.]/g, ""))
              }
              placeholder="Enter starting fee"
              className="flex-1 px-md py-sm text-sm outline-none"
            />
          </div>
        </div>

        <div>
          <FieldLabel required>Business Website</FieldLabel>
          <div className="mt-1 flex rounded-xs border border-neutral-border-soft overflow-hidden">
            <span className="px-md py-sm text-sm bg-neutral-surface-subtle border-r border-neutral-border-soft">
              https://
            </span>
            <input
              value={portfolioLink}
              onChange={(e) => setPortfolioLink(e.target.value.trim())}
              placeholder="Enter website URL"
              className="flex-1 px-md py-sm text-sm outline-none"
            />
          </div>
        </div>

        <div>
          <FieldLabel required>Industries</FieldLabel>
          <div className="mt-1">
            <MultiSelectChips
              options={STARTUP_SECTORS}
              values={industries}
              onChange={setIndustries}
              placeholder="Select industries"
            />
          </div>
        </div>

        <div>
          <FieldLabel required>Services</FieldLabel>
          <div className="mt-1">
            <div className="flex flex-wrap gap-2 mb-2">
              {services.map((s) => (
                <span
                  key={s}
                  className="inline-flex items-center gap-1 bg-primary/10 text-primary text-xs rounded-2xs px-2 py-1"
                >
                  {s}
                  <button
                    type="button"
                    onClick={() =>
                      setServices(services.filter((x) => x !== s))
                    }
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
            <input
              value={serviceQuery}
              onChange={(e) => setServiceQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  addService(serviceQuery);
                }
              }}
              placeholder="Type at least 3 characters or press Enter to add"
              className="w-full rounded-xs border border-neutral-border-soft px-md py-sm text-sm outline-none focus:border-primary focus:ring-1 focus:ring-primary"
            />
            {serviceQuery.length >= 3 && filtered.length ? (
              <div className="mt-1 rounded-xs border border-neutral-border-soft bg-white shadow-lg max-h-40 overflow-auto">
                {filtered.map((s) => (
                  <button
                    key={s}
                    type="button"
                    className="w-full text-left px-md py-sm text-sm hover:bg-neutral-surface-Hover"
                    onClick={() => addService(s)}
                  >
                    {s}
                  </button>
                ))}
              </div>
            ) : null}
          </div>
        </div>
      </div>

      <OnboardingFooter
        showBack
        disableNext={!canContinue}
        onBack={onBack}
        onNext={() => {
          patch({ startingFee, portfolioLink, industries, services });
          onNext();
        }}
      />
    </div>
  );
}
