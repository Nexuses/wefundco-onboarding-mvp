"use client";

import { useState, type FormEvent } from "react";
import { FieldInput, FieldLabel } from "./FormControls";
import { PrimaryButton, StepCard } from "./StepCard";

export type BasicDetailsValues = {
  companyName: string;
  city: string;
  website: string;
  contactName: string;
};

function BasicDetailsForm({
  initial,
  onContinue,
  onBack,
}: {
  initial?: Partial<BasicDetailsValues>;
  onContinue: (values: BasicDetailsValues) => void;
  onBack: () => void;
}) {
  const [companyName, setCompanyName] = useState(initial?.companyName || "");
  const [city, setCity] = useState(initial?.city || "");
  const [website, setWebsite] = useState(initial?.website || "");
  const [contactName, setContactName] = useState(initial?.contactName || "");
  const [error, setError] = useState("");

  function submit(e: FormEvent) {
    e.preventDefault();
    const name = companyName.trim();
    const place = city.trim();
    if (!name) {
      setError("Enter your company or business name to continue.");
      return;
    }
    if (!place) {
      setError("Enter your city to continue.");
      return;
    }
    setError("");
    onContinue({
      companyName: name,
      city: place,
      website: website.trim(),
      contactName: contactName.trim(),
    });
  }

  return (
    <form onSubmit={submit} className="mx-auto max-w-[400px] space-y-5 text-left">
      <div>
        <FieldLabel>Full name</FieldLabel>
        <FieldInput
          value={contactName}
          placeholder="e.g. Priya Sharma"
          autoFocus
          onChange={(e) => setContactName(e.target.value)}
        />
      </div>

      <div>
        <FieldLabel required>Company / business name</FieldLabel>
        <FieldInput
          value={companyName}
          placeholder="e.g. Nimbus Tech Solutions"
          onChange={(e) => {
            setCompanyName(e.target.value);
            setError("");
          }}
        />
      </div>

      <div>
        <FieldLabel required>City</FieldLabel>
        <FieldInput
          value={city}
          placeholder="e.g. Bengaluru"
          onChange={(e) => {
            setCity(e.target.value);
            setError("");
          }}
        />
      </div>

      <div>
        <FieldLabel>Website</FieldLabel>
        <FieldInput
          value={website}
          placeholder="https:// (optional)"
          onChange={(e) => setWebsite(e.target.value)}
        />
      </div>

      {error ? (
        <p className="text-xs font-medium text-text-error">{error}</p>
      ) : null}

      <div className="space-y-3 pt-1">
        <PrimaryButton type="submit">Continue to dashboard →</PrimaryButton>
        <button
          type="button"
          onClick={onBack}
          className="w-full text-center text-sm font-medium text-primary underline underline-offset-4"
        >
          Back to search
        </button>
      </div>
    </form>
  );
}

/** No-GST path: collect a few basics. Can render alone or embedded in Find. */
export function BasicDetails({
  initial,
  onContinue,
  onBack,
  embedded = false,
}: {
  initial?: Partial<BasicDetailsValues>;
  onContinue: (values: BasicDetailsValues) => void;
  onBack: () => void;
  /** When true, skip the outer StepCard (parent already provides it). */
  embedded?: boolean;
}) {
  const form = (
    <BasicDetailsForm
      initial={initial}
      onContinue={onContinue}
      onBack={onBack}
    />
  );

  if (embedded) return form;

  return (
    <StepCard
      title="Tell us a few basics"
      subtitle="No GST is fine. Share a couple of details so we can set up your profile, then you'll land on the dashboard."
    >
      {form}
    </StepCard>
  );
}
