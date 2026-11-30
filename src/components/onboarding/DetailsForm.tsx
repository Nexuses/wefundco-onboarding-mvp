"use client";

import { useState, useTransition } from "react";
import { Button, FieldError, Input, Label, MessageBox, Spinner } from "@/components/ui";
import type { BusinessType, OnboardingDetails } from "@/lib/types";
import { needsCin } from "@/lib/types";

const BUSINESS_TYPES: BusinessType[] = [
  "Private Limited",
  "Public Limited",
  "LLP",
  "Partnership",
  "Proprietorship",
  "Other",
];

interface DetailsFormProps {
  details: OnboardingDetails;
  gstVerified: boolean;
  noGst: boolean;
  claimMode?: boolean;
  onChange: (details: OnboardingDetails) => void;
  onComplete: (payload: {
    details: OnboardingDetails;
    cinMatched?: boolean;
    mcaOrderId?: string;
  }) => void;
}

export function DetailsForm({
  details,
  gstVerified,
  noGst,
  claimMode = false,
  onChange,
  onComplete,
}: DetailsFormProps) {
  const [error, setError] = useState<string | null>(null);
  const [cinMessage, setCinMessage] = useState<string | null>(null);
  const [cinTone, setCinTone] = useState<"success" | "danger" | "warning">(
    "success",
  );
  const [pending, startTransition] = useTransition();
  const showCin = needsCin(details.businessType);

  function update<K extends keyof OnboardingDetails>(
    key: K,
    value: OnboardingDetails[K],
  ) {
    onChange({ ...details, [key]: value });
    setError(null);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setCinMessage(null);

    if (!details.tradeName.trim() && !details.legalName.trim()) {
      setError("Enter your business name to continue.");
      return;
    }
    if (!details.contactEmail.trim()) {
      setError("Enter a contact email so we can reach you.");
      return;
    }

    startTransition(async () => {
      let cinMatched: boolean | undefined;
      let mcaOrderId: string | undefined;

      if (showCin && details.cin.trim()) {
        try {
          const res = await fetch("/api/cin", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              cin: details.cin.trim(),
              gstLegalName: details.legalName || details.tradeName,
            }),
          });
          const data = await res.json();
          if (!data.matched) {
            setCinTone("danger");
            setCinMessage(
              data.error ??
                "This CIN belongs to a different company name. Please check it.",
            );
            // Block paid MCA order — user can clear CIN or fix it
            return;
          }
          cinMatched = true;
          mcaOrderId = data.mcaOrderId;
          setCinTone("success");
          setCinMessage(
            data.message ??
              "Company name matches. MCA documents will be fetched in the background.",
          );
        } catch {
          setCinTone("warning");
          setCinMessage(
            "We couldn't look up that CIN right now. You can continue without documents.",
          );
        }
      }

      try {
        const res = await fetch("/api/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            details,
            gstVerified,
            claimMode,
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          setError(data.error ?? "Something went wrong. Please try again.");
          return;
        }
        onComplete({ details, cinMatched, mcaOrderId });
      } catch {
        setError("Something went wrong saving your profile. Please try again.");
      }
    });
  }

  return (
    <div className="animate-fade-up">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight text-[var(--ink)] sm:text-4xl">
            Confirm your details
          </h1>
          <p className="mt-3 max-w-md text-[var(--ink-muted)] leading-relaxed">
            {noGst
              ? "Fill in what you can — everything is editable later."
              : "We've filled these from the registry. Edit anything that looks off."}
          </p>
        </div>
        {gstVerified ? (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--success-soft)] px-3 py-1.5 text-xs font-semibold text-[var(--success)]">
            <span aria-hidden>✓</span> GST-verified
          </span>
        ) : !noGst ? (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent-soft)] px-3 py-1.5 text-xs font-semibold text-[#7a4e14]">
            Unverified — remind later
          </span>
        ) : null}
      </div>

      <form onSubmit={handleSubmit} className="mt-8 space-y-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="tradeName">Trade name</Label>
            <Input
              id="tradeName"
              value={details.tradeName}
              onChange={(e) => update("tradeName", e.target.value)}
            />
          </div>
          <div>
            <Label htmlFor="legalName">Legal name</Label>
            <Input
              id="legalName"
              value={details.legalName}
              onChange={(e) => update("legalName", e.target.value)}
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="businessType">Business type</Label>
            <select
              id="businessType"
              value={details.businessType}
              onChange={(e) =>
                update("businessType", e.target.value as BusinessType | "")
              }
              className="w-full rounded-xl border border-[var(--border)] bg-white px-4 py-3.5 text-[var(--ink)] shadow-sm outline-none focus:border-[var(--brand)] focus:ring-2 focus:ring-[var(--brand)]/15"
            >
              <option value="">Select type</option>
              {BUSINESS_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>
          <div>
            <Label htmlFor="gstin">GSTIN {noGst ? "(optional)" : ""}</Label>
            <Input
              id="gstin"
              value={details.gstin}
              onChange={(e) =>
                update("gstin", e.target.value.toUpperCase())
              }
              className="font-mono"
              disabled={!noGst && Boolean(details.gstin)}
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="city">City</Label>
            <Input
              id="city"
              value={details.city}
              onChange={(e) => update("city", e.target.value)}
            />
          </div>
          <div>
            <Label htmlFor="state">State</Label>
            <Input
              id="state"
              value={details.state}
              onChange={(e) => update("state", e.target.value)}
            />
          </div>
        </div>

        <div>
          <Label htmlFor="address">Address</Label>
          <Input
            id="address"
            value={details.address}
            onChange={(e) => update("address", e.target.value)}
          />
        </div>

        {showCin ? (
          <div>
            <Label htmlFor="cin">CIN / LLPIN</Label>
            <Input
              id="cin"
              value={details.cin}
              onChange={(e) => {
                update("cin", e.target.value.toUpperCase());
                setCinMessage(null);
              }}
              placeholder="e.g. U72900KA2019PTC123456"
              className="font-mono"
            />
            <p className="mt-1.5 text-xs text-[var(--ink-faint)]">
              We match this to your GST legal name before ordering MCA documents.
              Demo match:{" "}
              <code className="rounded bg-black/5 px-1">U72900KA2019PTC123456</code>{" "}
              for Nimbus.
            </p>
            {cinMessage ? (
              <div className="mt-3">
                <MessageBox tone={cinTone}>{cinMessage}</MessageBox>
              </div>
            ) : null}
          </div>
        ) : null}

        <div className="border-t border-[var(--border)] pt-5">
          <p className="mb-4 text-sm font-semibold text-[var(--ink)]">
            Primary contact
          </p>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="contactName">Your name</Label>
              <Input
                id="contactName"
                value={details.contactName}
                onChange={(e) => update("contactName", e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="contactPhone">Phone</Label>
              <Input
                id="contactPhone"
                value={details.contactPhone}
                onChange={(e) => update("contactPhone", e.target.value)}
                inputMode="tel"
              />
            </div>
          </div>
          <div className="mt-4">
            <Label htmlFor="contactEmail">Email</Label>
            <Input
              id="contactEmail"
              type="email"
              value={details.contactEmail}
              onChange={(e) => update("contactEmail", e.target.value)}
              required
            />
          </div>
        </div>

        <FieldError>{error}</FieldError>

        <Button type="submit" disabled={pending} className="w-full sm:w-auto">
          {pending ? (
            <>
              <Spinner /> Saving…
            </>
          ) : (
            "Finish onboarding"
          )}
        </Button>
      </form>
    </div>
  );
}
