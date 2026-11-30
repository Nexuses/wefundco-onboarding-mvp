"use client";

import { useState, useTransition } from "react";
import { Progress } from "./Progress";
import { FindBusiness } from "./FindBusiness";
import { ConfirmBusiness } from "./ConfirmBusiness";
import { VerifyOwnership } from "./VerifyOwnership";
import { DetailsForm } from "./DetailsForm";
import { Done } from "./Done";
import { MessageBox, Spinner } from "@/components/ui";
import {
  detailsFromBusiness,
  emptyDetails,
  type GstBusiness,
  type OnboardingDetails,
  type OnboardingStep,
} from "@/lib/types";

export function OnboardingWizard() {
  const [step, setStep] = useState<OnboardingStep>("find");
  const [business, setBusiness] = useState<GstBusiness | null>(null);
  const [isDuplicate, setIsDuplicate] = useState(false);
  const [claimMode, setClaimMode] = useState(false);
  const [gstVerified, setGstVerified] = useState(false);
  const [skippedOtp, setSkippedOtp] = useState(false);
  const [noGst, setNoGst] = useState(false);
  const [details, setDetails] = useState<OnboardingDetails>(emptyDetails());
  const [mcaOrderId, setMcaOrderId] = useState<string | undefined>();
  const [supportNotice, setSupportNotice] = useState(false);
  const [loadingPick, startPick] = useTransition();
  const [pickError, setPickError] = useState<string | null>(null);

  function resetToFind() {
    setStep("find");
    setBusiness(null);
    setIsDuplicate(false);
    setClaimMode(false);
    setGstVerified(false);
    setSkippedOtp(false);
    setNoGst(false);
    setDetails(emptyDetails());
    setMcaOrderId(undefined);
    setSupportNotice(false);
    setPickError(null);
  }

  function handleFound(
    b: GstBusiness,
    duplicate: boolean,
    _consentId: string,
  ) {
    setBusiness(b);
    setDetails(detailsFromBusiness(b));
    setIsDuplicate(duplicate);
    setNoGst(false);
    setStep("confirm");
  }

  function handlePickMatch(gstin: string, _consentId: string) {
    setPickError(null);
    startPick(async () => {
      try {
        const res = await fetch("/api/gstin", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ gstin }),
        });
        const data = await res.json();
        if (!data.business) {
          if (data.canManual) {
            setNoGst(false);
            setDetails(emptyDetails());
            setStep("details");
            return;
          }
          setPickError(data.error ?? "We couldn't load that business.");
          return;
        }
        handleFound(data.business, Boolean(data.duplicate), _consentId);
      } catch {
        setPickError(
          "We couldn't fetch your details right now. Please fill them in, it takes a minute.",
        );
      }
    });
  }

  function goToDetailsUnverified() {
    setGstVerified(false);
    setSkippedOtp(true);
    setStep("details");
  }

  return (
    <div className="mx-auto flex w-full max-w-xl flex-col">
      {step !== "done" ? (
        <div className="mb-6 flex justify-center sm:mb-8">
          <Progress step={step} />
        </div>
      ) : null}

      <main className="rounded-3xl border border-[var(--border)] bg-[var(--surface)]/90 p-6 shadow-[var(--shadow)] backdrop-blur-sm sm:p-9">
        {loadingPick ? (
          <div className="flex min-h-[240px] items-center justify-center gap-3 text-sm text-[var(--ink-muted)]">
            <Spinner className="border-[var(--brand)]/30 border-t-[var(--brand)]" />
            Loading business details…
          </div>
        ) : null}

        {pickError && step === "find" ? (
          <div className="mb-6">
            <MessageBox tone="danger">{pickError}</MessageBox>
            <button
              type="button"
              className="mt-3 text-sm font-medium text-[var(--brand)] underline-offset-4 hover:underline"
              onClick={() => {
                setPickError(null);
                setDetails(emptyDetails());
                setNoGst(true);
                setStep("details");
              }}
            >
              Fill in details manually
            </button>
          </div>
        ) : null}

        {!loadingPick && step === "find" ? (
          <FindBusiness
            onFound={handleFound}
            onNoGst={() => {
              setNoGst(true);
              setBusiness(null);
              setDetails(emptyDetails());
              setStep("details");
            }}
            onManual={(message) => {
              setNoGst(false);
              setDetails(emptyDetails());
              if (message) setPickError(message);
              setStep("details");
            }}
            onPickMatch={handlePickMatch}
          />
        ) : null}

        {!loadingPick && step === "confirm" && business ? (
          <ConfirmBusiness
            business={business}
            isDuplicate={isDuplicate}
            onConfirm={() => setStep("verify")}
            onNotMine={resetToFind}
            onClaim={() => {
              setClaimMode(true);
              setStep("verify");
            }}
            onContactSupport={() => setSupportNotice(true)}
          />
        ) : null}

        {supportNotice && step === "confirm" ? (
          <div className="mt-4">
            <MessageBox tone="info" title="Contact support">
              Email{" "}
              <a
                className="font-semibold underline underline-offset-2"
                href="mailto:support@wefundco.com"
              >
                support@wefundco.com
              </a>{" "}
              with your GSTIN and we&apos;ll help you get access.
            </MessageBox>
          </div>
        ) : null}

        {!loadingPick && step === "verify" && business ? (
          <VerifyOwnership
            gstin={business.gstin}
            phoneMasked={business.phoneMasked}
            claimMode={claimMode}
            onVerified={() => {
              setGstVerified(true);
              setSkippedOtp(false);
              if (claimMode) {
                // Claimed — continue into details with verified badge
                setIsDuplicate(false);
              }
              setStep("details");
            }}
            onSkip={() => {
              if (claimMode) {
                // Can't claim without OTP — send back with message
                setClaimMode(false);
                setStep("confirm");
                return;
              }
              goToDetailsUnverified();
            }}
          />
        ) : null}

        {!loadingPick && step === "details" ? (
          <>
            {pickError ? (
              <div className="mb-6">
                <MessageBox tone="warning">{pickError}</MessageBox>
              </div>
            ) : null}
            <DetailsForm
              details={details}
              gstVerified={gstVerified}
              noGst={noGst}
              claimMode={claimMode}
              onChange={setDetails}
              onComplete={({ mcaOrderId: orderId }) => {
                setMcaOrderId(orderId);
                setStep("done");
              }}
            />
          </>
        ) : null}

        {!loadingPick && step === "done" ? (
          <Done
            tradeName={details.tradeName || details.legalName}
            gstVerified={gstVerified}
            noGst={noGst}
            skippedOtp={skippedOtp}
            mcaOrderId={mcaOrderId}
            onRestart={resetToFind}
          />
        ) : null}
      </main>

      <p className="mt-6 text-center text-xs text-[var(--ink-faint)]">
        Prepared for WeFundCo · Surepass onboarding MVP · Nexuses
      </p>
    </div>
  );
}
