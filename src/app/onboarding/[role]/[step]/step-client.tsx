"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect, useMemo } from "react";
import { OnboardingShell } from "@/components/onboarding/OnboardingShell";
import { CompanyStep } from "@/components/onboarding/steps/CompanyStep";
import { KycStep } from "@/components/onboarding/steps/KycStep";
import { InvestmentStep } from "@/components/onboarding/steps/InvestmentStep";
import { DocumentsStep } from "@/components/onboarding/steps/DocumentsStep";
import { InterestsStep } from "@/components/onboarding/steps/InterestsStep";
import { ServicesStep } from "@/components/onboarding/steps/ServicesStep";
import { MediaStep } from "@/components/onboarding/steps/MediaStep";
import { DoneStep } from "@/components/onboarding/steps/DoneStep";
import {
  isValidRole,
  isValidStep,
  onboardingConfig,
  stepProgress,
  type OnboardingRole,
  type StepKey,
} from "@/lib/onboarding.config";

export function OnboardingStepClient() {
  const params = useParams();
  const router = useRouter();
  const roleParam = String(params.role || "");
  const stepParam = String(params.step || "");

  const valid = isValidRole(roleParam) && isValidStep(stepParam);
  const role = roleParam as OnboardingRole;
  const step = stepParam as StepKey;

  const steps = useMemo(
    () => (valid ? onboardingConfig[role] : []),
    [valid, role],
  );

  useEffect(() => {
    if (!valid) router.replace("/onboarding/start");
    else if (!steps.includes(step)) {
      router.replace(`/onboarding/${role}/company`);
    }
  }, [valid, steps, step, role, router]);

  if (!valid || !steps.includes(step)) return null;

  const idx = steps.indexOf(step);
  const progress = stepProgress(role, step);
  const showSaveExit =
    role !== "vendor" && (step === "interests" || step === "documents");

  function goNext() {
    const next = steps[idx + 1];
    if (next) router.push(`/onboarding/${role}/${next}`);
  }

  function goBack() {
    const prev = steps[idx - 1];
    if (prev) router.push(`/onboarding/${role}/${prev}`);
    else router.push("/onboarding/start");
  }

  return (
    <OnboardingShell
      role={role}
      step={step}
      progress={progress}
      showSaveExit={showSaveExit}
      canExit
      onSaveExit={() => router.push("/dashboard")}
      hideHeader={step === "done"}
    >
      {step === "company" ? (
        <CompanyStep role={role} onNext={goNext} />
      ) : null}
      {step === "kyc" ? <KycStep onBack={goBack} onNext={goNext} /> : null}
      {step === "investment" ? (
        <InvestmentStep role={role} onBack={goBack} onNext={goNext} />
      ) : null}
      {step === "documents" ? (
        <DocumentsStep onBack={goBack} onNext={goNext} />
      ) : null}
      {step === "interests" ? (
        <InterestsStep onBack={goBack} onNext={goNext} />
      ) : null}
      {step === "services" ? (
        <ServicesStep onBack={goBack} onNext={goNext} />
      ) : null}
      {step === "media" ? <MediaStep onBack={goBack} onNext={goNext} /> : null}
      {step === "done" ? <DoneStep role={role} /> : null}
    </OnboardingShell>
  );
}
