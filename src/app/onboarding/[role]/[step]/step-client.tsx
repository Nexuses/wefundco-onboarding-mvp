"use client";

import { useParams, useRouter, useSearchParams } from "next/navigation";
import { useEffect } from "react";
import { OnboardingShell } from "@/components/onboarding/OnboardingShell";
import type { BasicDetailsValues } from "@/components/onboarding/BasicDetails";
import { FindBusiness } from "@/components/onboarding/FindBusiness";
import { ConfirmBusiness } from "@/components/onboarding/ConfirmBusiness";
import { VerifyOwnership } from "@/components/onboarding/VerifyOwnership";
import {
  isValidRole,
  isValidStep,
  profileFromGstBusiness,
  stepProgress,
  type OnboardingRole,
  type StepKey,
} from "@/lib/onboarding.config";
import { useOnboarding } from "@/lib/onboarding-store";
import type { GstBusiness } from "@/lib/types";

/**
 * Onboarding: find → confirm → verify (GST path).
 * No GST: basic details form shows inline on find, then dashboard.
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

  // "details" used to be a separate route - send those users back to find.
  const ready =
    hydrated &&
    valid &&
    (step === "find" ||
      step === "details" ||
      (step === "confirm" && !!state.gstBusiness) ||
      (step === "verify" && !!state.gstin));

  useEffect(() => {
    if (!hydrated) return;
    if (!valid) router.replace("/onboarding/start");
    else if (step === "details") router.replace(`/onboarding/${role}/find`);
    else if (!ready) router.replace(`/onboarding/${role}/find`);
  }, [hydrated, valid, ready, role, step, router]);

  if (!ready || step === "details") return null;

  function handleFound(business: GstBusiness, duplicate: boolean) {
    patch({
      ...profileFromGstBusiness(business),
      gstDuplicate: duplicate,
      noGst: false,
    });
    router.push(`/onboarding/${role}/confirm`);
  }

  function handleNoGstContinue(values: BasicDetailsValues) {
    patch({
      gstin: undefined,
      gstBusiness: undefined,
      gstVerified: false,
      gstDuplicate: false,
      noGst: true,
      companyName: values.companyName,
      entityName: values.companyName,
      city: values.city,
      website: values.website || undefined,
      displayName: values.contactName || state.displayName,
      country: state.country || "India",
    });
    router.push("/dashboard");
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
    patch({
      gstVerified: true,
      kycSaved: true,
      noGst: false,
    });
    router.push("/dashboard");
  }

  function handleSkipVerify() {
    if (claimMode) {
      router.push(`/onboarding/${role}/confirm`);
      return;
    }
    // GST was found/confirmed - mark KYC progress even if OTP is deferred.
    patch({
      gstVerified: false,
      kycSaved: Boolean(state.gstin && state.gstBusiness),
      noGst: false,
    });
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
          initialBasics={{
            companyName: state.companyName || state.entityName || "",
            city: state.city || "",
            website: state.website || "",
            contactName: state.displayName || "",
          }}
          onFound={handleFound}
          onNoGstContinue={handleNoGstContinue}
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
