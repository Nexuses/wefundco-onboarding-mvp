import { Suspense } from "react";
import { OnboardingStepClient } from "./step-client";

export default function OnboardingStepPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-gradient-main flex items-center justify-center text-sm text-text-body">
          Loading…
        </div>
      }
    >
      <OnboardingStepClient />
    </Suspense>
  );
}
