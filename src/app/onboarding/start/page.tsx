"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { SignupHeroPanel } from "@/components/signup/SignupHeroPanel";
import { SelectDropdown } from "@/components/onboarding/FormControls";
import { COUNTRIES, type OnboardingRole } from "@/lib/onboarding.config";
import { useOnboarding } from "@/lib/onboarding-store";

const ROLES = ["Startup", "Investor", "Vendor"];

function roleSlug(label: string): OnboardingRole | null {
  if (label === "Startup") return "startup";
  if (label === "Investor") return "investor";
  if (label === "Vendor") return "vendor";
  return null;
}

export default function OnboardingStartPage() {
  const router = useRouter();
  const { setBasics } = useOnboarding();
  const [country, setCountry] = useState("India");
  const [roleLabel, setRoleLabel] = useState("");
  const [countryError, setCountryError] = useState("");
  const [roleError, setRoleError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  function submit() {
    setCountryError("");
    setRoleError("");
    if (!country) {
      setCountryError("Please select your country");
      return;
    }
    const role = roleSlug(roleLabel);
    if (!role) {
      setRoleError("Please select your role");
      return;
    }
    setSubmitting(true);
    setBasics({
      email: "demo@wefundco.com",
      displayName: "Demo",
      role,
      country,
    });
    router.push(`/onboarding/${role}/find`);
  }

  return (
    <div className="min-h-screen w-full flex bg-white">
      <SignupHeroPanel />
      <div className="flex-1 flex flex-col items-center justify-center px-4 py-8 lg:py-[96px] gap-14">
        <Image
          src="/images/WeFundCoLogo.svg"
          alt="WeFundCo - Where Vision Meets Capital"
          width={196}
          height={52}
          className="w-[196px] h-[52px] object-contain"
          priority
        />

        <div className="w-full max-w-[370px] bg-white rounded-md border border-neutral-border-soft shadow-[0_10px_14px_0_rgba(15,42,81,0.03)] p-10 flex flex-col items-center gap-lg">
          <div className="flex items-center justify-center gap-md w-full mb-6">
            <div className="w-10 h-10 rounded-full bg-neutral-border-soft flex items-center justify-center text-sm font-semibold text-text-title">
              D
            </div>
            <div className="flex flex-col justify-center items-start gap-xs">
              <div className="text-lg font-semibold text-text-title leading-6">
                Demo User
              </div>
              <div className="text-xs font-medium text-text-body leading-4">
                demo@wefundco.com
              </div>
            </div>
          </div>

          <div className="flex flex-col items-start gap-xbig w-full">
            <div className="flex flex-col items-start gap-xs w-full">
              <div className="flex items-center gap-xs pb-2xs">
                <label className="text-sm font-normal text-text-title leading-5">
                  Country
                </label>
                <span className="text-sm font-medium text-text-error leading-5 pt-xs">
                  *
                </span>
              </div>
              <SelectDropdown
                value={country}
                options={COUNTRIES.map((c) => c.name)}
                placeholder="Select Country"
                onChange={setCountry}
                error={countryError}
              />
            </div>

            <div className="flex flex-col items-start gap-xs w-full">
              <div className="flex items-center gap-xs pb-2xs">
                <label className="text-sm font-normal text-text-title leading-5">
                  Role
                </label>
                <span className="text-sm font-medium text-text-error leading-5 pt-xs">
                  *
                </span>
              </div>
              <SelectDropdown
                value={roleLabel}
                options={ROLES}
                placeholder="Select Role"
                onChange={setRoleLabel}
                error={roleError}
              />
            </div>

            <button
              type="button"
              className="flex w-full items-center gap-sm rounded-xs border border-dashed border-primary-border-subtle px-md py-sm text-left text-sm font-medium text-primary transition hover:bg-primary-surface-Soft/50"
            >
              <Image
                src="https://cdn-nexlink.s3.us-east-2.amazonaws.com/LinkedIn_icon.svg_1796204523043_ev7n.webp"
                alt=""
                width={20}
                height={20}
                className="h-5 w-5 shrink-0"
              />
              Verify with LinkedIn
            </button>

            <button
              type="button"
              disabled={submitting}
              onClick={submit}
              className="w-full rounded-xs bg-primary text-text-inverse text-sm font-medium py-3 hover:bg-opacity-90 disabled:opacity-50"
            >
              {submitting ? "Submitting..." : "Submit"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
