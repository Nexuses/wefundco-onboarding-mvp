"use client";

import { useParams, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo } from "react";
import { OnboardingShell } from "@/components/onboarding/OnboardingShell";
import { FindBusiness } from "@/components/onboarding/FindBusiness";
import { ConfirmBusiness } from "@/components/onboarding/ConfirmBusiness";
import { VerifyOwnership } from "@/components/onboarding/VerifyOwnership";
import {
  isValidRole,
  isValidStep,
  onboardingConfig,
  profileFromGstBusiness,
  stepProgress,
  type OnboardingRole,
  type StepKey,
} from "@/lib/onboarding.config";
import { useOnboarding } from "@/lib/onboarding-store";
import type { GstBusiness } from "@/lib/types";

/**
 * 3-screen onboarding: find → confirm → verify.
 * Everything else (company, investment, documents, interests…) lives in the dashboard.
 */
export function OnboardingStepClient() {
  const params = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();
  const { state, patch, hydrated } = useOnboarding();

  const roleParam = String(params.role || "");
  const stepParam = String(params.step || "");
  const valid = isValidRole(roleParam) && isValidStep(stepParam);
  const role = roleParam as OnboardingRole;
  const step = stepParam as StepKey;
  const claimMode = searchParams.get("mode") === "claim";

  const steps = useMemo(
    () => (valid ? onboardingConfig[role] : []),
    [valid, role],
  );

  // Each screen depends on data from the screen before it.
  const ready =
    hydrated &&
    valid &&
    ((step === "find") ||
      (step === "confirm" && !!state.gstBusiness) ||
      (step === "verify" && !!state.gstin));

  useEffect(() => {
    if (!hydrated) return;
    if (!valid) router.replace("/onboarding/start");
    else if (!ready) router.replace(`/onboarding/${role}/find`);
  }, [hydrated, valid, ready, role, router]);

  if (!ready) return null;

  function handleFound(business: GstBusiness, duplicate: boolean) {
    patch({
      ...profileFromGstBusiness(business),
      gstDuplicate: duplicate,
      noGst: false,
    });
    router.push(`/onboarding/${role}/confirm`);
  }

  function handleNoGst() {
    patch({
      gstin: undefined,
      gstBusiness: undefined,
      gstVerified: false,
      gstDuplicate: false,
      noGst: true,
    });
    // No GST (or lookup failed): open the Company Details form empty so the user fills it in.
    router.push("/dashboard/sections/company");
  }

  function handleNotMine() {
    patch({
      gstin: undefined,
      gstBusiness: undefined,
      gstVerified: false,
      gstDuplicate: false,
    });
    router.push(`/onboarding/${role}/find`);
  }

  function handleVerified() {
    patch({ gstVerified: true });
    router.push("/dashboard");
  }

  function handleSkipVerify() {
    if (claimMode) {
      router.push(`/onboarding/${role}/confirm`);
      return;
    }
    patch({ gstVerified: false });
    router.push("/dashboard");
  }

  return (
    <OnboardingShell
      role={role}
      step={step}
      progress={stepProgress(role, step)}
    >
      {step === "find" ? (
        <FindBusiness
          initialQuery={state.gstin || ""}
          onFound={handleFound}
          onNoGst={handleNoGst}
        />
      ) : null}

      {step === "confirm" && state.gstBusiness ? (
        <ConfirmBusiness
          business={state.gstBusiness}
          isDuplicate={!!state.gstDuplicate}
          onConfirm={() => router.push(`/onboarding/${role}/verify`)}
          onNotMine={handleNotMine}
          onClaim={() => router.push(`/onboarding/${role}/verify?mode=claim`)}
        />
      ) : null}

      {step === "verify" && state.gstin ? (
        <VerifyOwnership
          gstin={state.gstin}
          phoneMasked={state.phoneMasked}
          claimMode={claimMode}
          onVerified={handleVerified}
          onSkip={handleSkipVerify}
        />
      ) : null}
    </OnboardingShell>
  );
}
