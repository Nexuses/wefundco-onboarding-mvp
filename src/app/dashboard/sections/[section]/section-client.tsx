"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect } from "react";
import {
  CompanyDescriptionMobile,
  CompanyDescriptionPanel,
} from "@/components/profile/CompanyDescriptionPanel";
import { ProfileShell } from "@/components/profile/ProfileShell";
import { ProfileTabs } from "@/components/profile/ProfileTabs";
import { CompanyStep } from "@/components/onboarding/steps/CompanyStep";
import { DocumentsStep } from "@/components/onboarding/steps/DocumentsStep";
import { InterestsStep } from "@/components/onboarding/steps/InterestsStep";
import { InvestmentStep } from "@/components/onboarding/steps/InvestmentStep";
import { KycStep } from "@/components/onboarding/steps/KycStep";
import { MediaStep } from "@/components/onboarding/steps/MediaStep";
import { ServicesStep } from "@/components/onboarding/steps/ServicesStep";
import {
  dashboardSectionsConfig,
  isValidSection,
  type SectionKey,
} from "@/lib/onboarding.config";
import { useOnboarding } from "@/lib/onboarding-store";

export function SectionClient() {
  const params = useParams();
  const router = useRouter();
  const { state, hydrated } = useOnboarding();
  const section = String(params.section || "");
  // Same default as the dashboard page when no role has been saved yet.
  const role = state.role || "startup";
  const steps = dashboardSectionsConfig[role];

  const allowed = isValidSection(section) && steps.includes(section as SectionKey);

  // Like the Nuxt app: steps after "Company Details" unlock once it is saved.
  const companyIdx = steps.indexOf("company");
  const isLocked = (k: SectionKey) =>
    companyIdx >= 0 && steps.indexOf(k) > companyIdx && !state.companySaved;
  const isDone = (k: SectionKey) => {
    if (k === "kyc") return Boolean(state.kycSaved);
    if (k === "company") return Boolean(state.companySaved);
    return false;
  };

  const locked = allowed && isLocked(section as SectionKey);

  useEffect(() => {
    if (!hydrated) return;
    if (!allowed) router.replace("/dashboard");
    else if (locked) router.replace("/dashboard/sections/company");
  }, [hydrated, allowed, locked, router]);

  if (!hydrated || !allowed || locked) return null;

  const key = section as SectionKey;
  const idx = steps.indexOf(key);
  const isFirst = idx === 0;
  const isLast = idx === steps.length - 1;

  const goPrev = () =>
    router.push(
      isFirst ? "/dashboard" : `/dashboard/sections/${steps[idx - 1]}`,
    );
  const goNext = () =>
    router.push(
      isLast ? "/dashboard" : `/dashboard/sections/${steps[idx + 1]}`,
    );

  return (
    <ProfileShell
      role={role}
      isFirst={isFirst}
      isLast={isLast}
      onPrev={goPrev}
      tabs={
        <ProfileTabs
          steps={steps}
          active={key}
          isLocked={isLocked}
          isDone={isDone}
        />
      }
      rightPanel={<CompanyDescriptionPanel role={role} />}
      mobilePanel={<CompanyDescriptionMobile role={role} />}
    >
      <div key={key}>
        {key === "kyc" ? <KycStep onBack={goPrev} onNext={goNext} /> : null}
        {key === "company" ? <CompanyStep role={role} onNext={goNext} /> : null}
        {key === "investment" ? (
          <InvestmentStep role={role} onBack={goPrev} onNext={goNext} />
        ) : null}
        {key === "documents" ? (
          <DocumentsStep onBack={goPrev} onNext={goNext} />
        ) : null}
        {key === "interests" ? (
          <InterestsStep onBack={goPrev} onNext={goNext} />
        ) : null}
        {key === "services" ? (
          <ServicesStep onBack={goPrev} onNext={goNext} />
        ) : null}
        {key === "media" ? <MediaStep onBack={goPrev} onNext={goNext} /> : null}
      </div>
    </ProfileShell>
  );
}
