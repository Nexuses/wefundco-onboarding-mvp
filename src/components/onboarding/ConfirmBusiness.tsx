"use client";

import type { GstBusiness } from "@/lib/types";
import {
  Notice,
  PrimaryButton,
  SecondaryButton,
  StepCard,
} from "./StepCard";

/** Screen 2 - "Is this you?" with the registry card and a duplicate check. */
export function ConfirmBusiness({
  business,
  isDuplicate,
  onConfirm,
  onNotMine,
  onClaim,
}: {
  business: GstBusiness;
  isDuplicate: boolean;
  onConfirm: () => void;
  onNotMine: () => void;
  onClaim: () => void;
}) {
  const location = [business.city, business.state].filter(Boolean).join(", ");
  const displayName = business.tradeName || business.legalName;
  const initial = (displayName || "?").trim().charAt(0).toUpperCase();

  return (
    <StepCard
      title="Is this you?"
      subtitle="Confirm these registry details before we continue."
    >
      <div className="mx-auto max-w-[520px] text-left">
        {/* Registry card */}
        <div className="overflow-hidden rounded-2xl border border-neutral-border-soft bg-white">
          <div className="flex items-center gap-4 border-b border-neutral-border-soft bg-gradient-to-br from-primary-surface-Soft to-white p-5">
            <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-primary text-lg font-semibold text-white shadow-[0_8px_18px_-8px_rgba(24,149,178,0.8)]">
              {initial}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-text-muted">
                Trade name
              </p>
              <p className="truncate text-lg font-semibold text-text-title">
                {displayName}
              </p>
            </div>
            {business.status ? (
              <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#E7F7EE] px-3 py-1 text-xs font-semibold text-[#0F7A43]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#0F7A43]" />
                {business.status}
              </span>
            ) : null}
          </div>

          <dl className="grid gap-x-6 gap-y-5 p-5 sm:grid-cols-2">
            <Detail label="Legal name" value={business.legalName} />
            <Detail label="Business type" value={business.businessType} />
            <Detail label="Location" value={location || "-"} />
            <Detail label="GSTIN" value={business.gstin} mono />
          </dl>
        </div>

        {isDuplicate ? (
          <div className="mt-5">
            <Notice tone="warn">
              <p className="font-semibold">
                This business is already on WeFundCo
              </p>
              <p className="mt-1">
                If you own this business, verify with a GST code to claim the
                account. Otherwise, contact support.
              </p>
            </Notice>
          </div>
        ) : null}

        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          <SecondaryButton onClick={onNotMine}>
            Not mine - search again
          </SecondaryButton>
          {isDuplicate ? (
            <PrimaryButton onClick={onClaim}>Verify to claim</PrimaryButton>
          ) : (
            <PrimaryButton onClick={onConfirm}>
              Yes, continue <span aria-hidden>→</span>
            </PrimaryButton>
          )}
        </div>

        {isDuplicate ? (
          <p className="mt-4 text-center text-sm text-text-body">
            Need help?{" "}
            <a
              href="mailto:support@wefundco.com?subject=Access%20to%20my%20GST%20business"
              className="font-medium text-primary underline underline-offset-4"
            >
              Contact support
            </a>
          </p>
        ) : null}
      </div>
    </StepCard>
  );
}

function Detail({
  label,
  value,
  mono,
}: {
  label: string;
  value: string;
  mono?: boolean;
}) {
  return (
    <div className="min-w-0">
      <dt className="text-[11px] font-semibold uppercase tracking-[0.12em] text-text-muted">
        {label}
      </dt>
      <dd
        className={`mt-1 break-words text-sm font-medium text-text-title ${
          mono ? "font-mono" : ""
        }`}
      >
        {value}
      </dd>
    </div>
  );
}
