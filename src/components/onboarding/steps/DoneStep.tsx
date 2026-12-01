"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import type { OnboardingRole } from "@/lib/onboarding.config";
import { useOnboarding } from "@/lib/onboarding-store";

export function DoneStep({ role }: { role: OnboardingRole }) {
  const { displayName } = useOnboarding();
  const router = useRouter();

  useEffect(() => {
    document.body.classList.add("onboarding-done");
    return () => document.body.classList.remove("onboarding-done");
  }, []);

  return (
    <div className="done-step min-h-[70vh] w-full flex flex-col items-center justify-center gap-20 lg:gap-[56px] px-4 py-14 lg:py-[104px]">
      <Image
        src="/images/WeFundCoLogo.svg"
        alt="WeFundCo"
        width={211}
        height={56}
        className="w-[211px] h-14 object-contain"
      />
      <div className="flex flex-col items-center gap-14 w-full max-w-[1152px] lg:mt-[32px]">
        <Image
          src="/images/onboarding/onboarding-done.svg"
          alt="Onboarding Done"
          width={280}
          height={200}
        />
      </div>
      <div className="flex flex-col items-center gap-xs w-full">
        <h1 className="text-[32px] font-bold text-text-title leading-10 tracking-[-0.64px] text-center">
          All Set {displayName}!
        </h1>
        {role === "startup" ? (
          <p className="text-sm font-medium text-text-body leading-[22px] text-center max-w-2xl">
            Start exploring investors, mentors, and opportunities curated for
            your startup.
            <br />
            The more you engage, the faster you grow.
          </p>
        ) : null}
        {role === "investor" ? (
          <p className="text-sm font-medium text-text-body leading-[22px] text-center max-w-2xl">
            Start exploring startups, vandors, and opportunities curated for
            your business.
            <br />
            The more you engage, the faster you grow.
          </p>
        ) : null}
        {role === "vendor" ? (
          <p className="text-sm font-medium text-text-body leading-[22px] text-center max-w-2xl">
            Start exploring startups, investors, and opportunities curated for
            your business.
            <br />
            The more you engage, the faster you grow.
          </p>
        ) : null}
      </div>
      <button
        type="button"
        onClick={() => router.push("/dashboard")}
        className="flex items-center gap-3xs px-4 py-2 rounded-xs bg-primary text-text-inverse text-base font-medium leading-5 hover:bg-opacity-90 transition-opacity"
      >
        <span>Get Started</span>
        <svg className="w-[18px] h-[18px]" viewBox="0 0 18 18" fill="none">
          <path
            d="M15.5855 9.39779L10.523 14.4603C10.4174 14.5658 10.2743 14.6251 10.125 14.6251C9.97573 14.6251 9.83258 14.5658 9.72703 14.4603C9.62148 14.3547 9.56219 14.2116 9.56219 14.0623C9.56219 13.9131 9.62148 13.7699 9.72703 13.6644L13.8298 9.56232H2.8125C2.66332 9.56232 2.52024 9.50306 2.41475 9.39757C2.30926 9.29208 2.25 9.14901 2.25 8.99982C2.25 8.85064 2.30926 8.70757 2.41475 8.60208C2.52024 8.49659 2.66332 8.43732 2.8125 8.43732H13.8298L9.72703 4.33529C9.62148 4.22975 9.56219 4.08659 9.56219 3.93732C9.56219 3.78806 9.62148 3.6449 9.72703 3.53936C9.83258 3.43381 9.97573 3.37451 10.125 3.37451C10.2743 3.37451 10.4174 3.43381 10.523 3.53936L15.5855 8.60186C15.6378 8.6541 15.6793 8.71613 15.7076 8.78442C15.7359 8.85271 15.7504 8.9259 15.7504 8.99982C15.7504 9.07375 15.7359 9.14694 15.7076 9.21523C15.6793 9.28351 15.6378 9.34555 15.5855 9.39779Z"
            fill="white"
          />
        </svg>
      </button>
    </div>
  );
}
