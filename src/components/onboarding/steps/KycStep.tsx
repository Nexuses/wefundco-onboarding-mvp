"use client";

import { useMemo, useState, useTransition } from "react";
import {
  profileFromGstBusiness,
  type OnboardingData,
} from "@/lib/onboarding.config";
import { useOnboarding } from "@/lib/onboarding-store";
import type { GstBusiness } from "@/lib/types";
import { OnboardingFooter } from "../OnboardingFooter";
import { FieldInput, FieldLabel } from "../FormControls";

function isValidGstinFormat(gstin: string): boolean {
  const g = (gstin || "").toUpperCase().trim();
  return /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/.test(g);
}

function Detail({ label, value }: { label: string; value?: string }) {
  if (!value) return null;
  return (
    <div className="min-w-0">
      <dt className="text-[11px] font-semibold uppercase tracking-[0.12em] text-text-muted">
        {label}
      </dt>
      <dd className="mt-1 break-words text-sm font-medium text-text-title">
        {value}
      </dd>
    </div>
  );
}

/** Registry details pulled from Surepass / GST lookup. */
function GstDetailsCard({
  business,
  verified,
}: {
  business: GstBusiness;
  verified: boolean;
}) {
  const location = [business.city, business.state].filter(Boolean).join(", ");
  return (
    <div className="overflow-hidden rounded-2xl border border-neutral-border-soft bg-white">
      <div className="flex items-center justify-between gap-3 border-b border-neutral-border-soft bg-gradient-to-br from-primary-surface-Soft to-white px-5 py-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-text-muted">
            From GST registry
          </p>
          <p className="mt-0.5 text-base font-semibold text-text-title">
            {business.tradeName || business.legalName}
          </p>
        </div>
        <span
          className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
            verified
              ? "bg-[#E7F7EE] text-[#0F7A43]"
              : "bg-neutral-surface-subtle text-text-body"
          }`}
        >
          <span
            className={`h-1.5 w-1.5 rounded-full ${
              verified ? "bg-[#0F7A43]" : "bg-text-muted"
            }`}
          />
          {verified ? "GST verified" : business.status || "Fetched"}
        </span>
      </div>

      <dl className="grid gap-x-6 gap-y-4 p-5 sm:grid-cols-2">
        <Detail label="GSTIN" value={business.gstin} />
        <Detail label="PAN" value={business.pan} />
        <Detail label="Legal name" value={business.legalName} />
        <Detail label="Trade name" value={business.tradeName} />
        <Detail label="Business type" value={business.businessType} />
        <Detail label="Status" value={business.status} />
        <Detail label="Location" value={location || undefined} />
        <Detail label="Registration date" value={business.registrationDate} />
        <Detail label="Phone on record" value={business.phoneMasked} />
        <Detail label="Email on record" value={business.emailMasked} />
        {business.address ? (
          <div className="sm:col-span-2">
            <Detail label="Address" value={business.address} />
          </div>
        ) : null}
      </dl>
    </div>
  );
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
  const [business, setBusiness] = useState<GstBusiness | null>(
    state.gstBusiness ?? null,
  );
  const [registeredTaxId, setRegisteredTaxId] = useState(
    state.registeredTaxId || "",
  );
  const [pending, startTransition] = useTransition();

  const gstValid = isValidGstinFormat(gstin);
  const hasGstDetails = !!business?.gstin;

  const canContinue = useMemo(() => {
    if (!isIndia) return registeredTaxId.trim().length >= 3;
    // After the 3-step Surepass flow we already have registry details.
    if (hasGstDetails) return true;
    return aadhaarVerified || gstVerified;
  }, [isIndia, registeredTaxId, aadhaarVerified, gstVerified, hasGstDetails]);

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
      try {
        const res = await fetch("/api/gstin", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ gstin }),
        });
        const data = await res.json();
        if (!data.business) {
          setGstError(data.error || "Could not verify this GSTIN");
          return;
        }
        const b = data.business as GstBusiness;
        setBusiness(b);
        setGstVerified(true);
        setGstin(b.gstin);
        patch({
          ...profileFromGstBusiness(b),
          gstVerified: true,
        } as Partial<OnboardingData>);
      } catch {
        setGstError("Could not verify this GSTIN right now. Try again.");
      }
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
              {hasGstDetails ? (
                <div className="mt-2">
                  <GstDetailsCard
                    business={business!}
                    verified={gstVerified}
                  />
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
                    {pending ? "…" : "Verify"}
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
            gstin: business?.gstin || gstin || state.gstin,
            gstVerified: gstVerified || state.gstVerified,
            pan: business?.pan || state.pan,
            address: business?.address || state.address,
            state: business?.state || state.state,
            registeredTaxId: registeredTaxId || undefined,
            gstBusiness: business || state.gstBusiness,
          });
          onNext();
        }}
      />
    </div>
  );
}
