"use client";

import { useMemo, useState, useTransition } from "react";
import { useOnboarding } from "@/lib/onboarding-store";
import { OnboardingFooter } from "../OnboardingFooter";
import { FieldInput, FieldLabel } from "../FormControls";

function isValidGstinFormat(gstin: string): boolean {
  const g = (gstin || "").toUpperCase().trim();
  return /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/.test(g);
}

export function KycStep({
  onBack,
  onNext,
}: {
  onBack: () => void;
  onNext: () => void;
}) {
  const { state, patch } = useOnboarding();
  const isIndia = (state.country || "India") === "India";
  const [aadhaarVerified, setAadhaarVerified] = useState(
    !!state.aadhaarVerified,
  );
  const [gstin, setGstin] = useState((state.gstin || "").toUpperCase());
  const [gstVerified, setGstVerified] = useState(!!state.gstVerified);
  const [gstError, setGstError] = useState("");
  const [registeredTaxId, setRegisteredTaxId] = useState(
    state.registeredTaxId || "",
  );
  const [pending, startTransition] = useTransition();

  const gstValid = isValidGstinFormat(gstin);

  const canContinue = useMemo(() => {
    if (!isIndia) return registeredTaxId.trim().length >= 3;
    return aadhaarVerified || gstVerified;
  }, [isIndia, registeredTaxId, aadhaarVerified, gstVerified]);

  function verifyAadhaar() {
    startTransition(async () => {
      await new Promise((r) => setTimeout(r, 600));
      setAadhaarVerified(true);
      patch({ aadhaarVerified: true, aadhaar: "XXXX-XXXX-XXXX" });
    });
  }

  function verifyGstin() {
    if (!gstValid) {
      setGstError("Enter a valid 15-character GSTIN");
      return;
    }
    setGstError("");
    startTransition(async () => {
      await new Promise((r) => setTimeout(r, 500));
      setGstVerified(true);
      patch({ gstin: gstin.toUpperCase(), gstVerified: true });
    });
  }

  return (
    <div className="w-full max-w-[768px]">
      <h2 className="text-2xl font-semibold text-text-title tracking-[-0.48px]">
        KYC Details
      </h2>
      <p className="mt-2 text-sm font-medium text-text-body leading-[22px]">
        Verify your identity securely so we can trust your profile.
      </p>

      <div className="mt-8 flex flex-col gap-2xbig">
        {isIndia ? (
          <>
            <div>
              <FieldLabel>Aadhaar Number</FieldLabel>
              <div className="mt-1 flex items-center gap-3">
                {aadhaarVerified ? (
                  <span className="inline-flex items-center gap-1 rounded-lg px-sm py-2xs text-sm font-medium bg-[#10B981] text-white">
                    Verified
                  </span>
                ) : (
                  <button
                    type="button"
                    disabled={pending}
                    onClick={verifyAadhaar}
                    className="inline-flex h-10 items-center justify-center rounded-lg border border-neutral-border-subtle bg-white px-5 text-sm font-medium text-text-title hover:border-primary disabled:opacity-50"
                  >
                    {pending ? "Verifying…" : "Verify with DigiLocker"}
                  </button>
                )}
              </div>
            </div>

            <div>
              <FieldLabel>GSTIN</FieldLabel>
              {gstVerified ? (
                <div className="mt-1">
                  <span className="inline-flex items-center gap-1 rounded-lg px-sm py-2xs text-sm font-medium bg-[#10B981] text-white">
                    Verified · {gstin}
                  </span>
                </div>
              ) : (
                <div className="mt-1 flex flex-col sm:flex-row gap-3">
                  <div className="flex-1">
                    <FieldInput
                      value={gstin}
                      maxLength={15}
                      placeholder="Enter GSTIN"
                      error={gstError}
                      onChange={(e) => {
                        setGstin(e.target.value.toUpperCase());
                        setGstError("");
                      }}
                    />
                  </div>
                  <button
                    type="button"
                    disabled={!gstValid || pending}
                    onClick={verifyGstin}
                    className="h-10 rounded-lg border px-4 text-sm font-medium max-w-[120px] disabled:border-neutral-border-subtle disabled:bg-slate-50 disabled:text-slate-500 border-primary bg-primary text-white hover:opacity-90"
                  >
                    Verify
                  </button>
                </div>
              )}
            </div>
          </>
        ) : (
          <div>
            <FieldLabel required>Registered Tax ID</FieldLabel>
            <div className="mt-1">
              <FieldInput
                value={registeredTaxId}
                placeholder="Enter ID Number"
                onChange={(e) => setRegisteredTaxId(e.target.value)}
              />
            </div>
          </div>
        )}
      </div>

      <OnboardingFooter
        showBack
        disableNext={!canContinue}
        onBack={onBack}
        onNext={() => {
          patch({
            aadhaarVerified,
            gstin: gstin || state.gstin,
            gstVerified: gstVerified || state.gstVerified,
            registeredTaxId: registeredTaxId || undefined,
          });
          onNext();
        }}
      />
    </div>
  );
}
