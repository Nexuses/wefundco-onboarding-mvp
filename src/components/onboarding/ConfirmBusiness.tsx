"use client";

import type { GstBusiness } from "@/lib/types";
import { Button, MessageBox } from "@/components/ui";

interface ConfirmBusinessProps {
  business: GstBusiness;
  isDuplicate: boolean;
  onConfirm: () => void;
  onNotMine: () => void;
  onClaim: () => void;
  onContactSupport: () => void;
}

export function ConfirmBusiness({
  business,
  isDuplicate,
  onConfirm,
  onNotMine,
  onClaim,
  onContactSupport,
}: ConfirmBusinessProps) {
  return (
    <div className="animate-fade-up">
      <h1 className="font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight text-[var(--ink)] sm:text-4xl">
        Is this you?
      </h1>
      <p className="mt-3 text-[var(--ink-muted)] leading-relaxed">
        Confirm these registry details before we continue.
      </p>

      <div className="mt-8 rounded-2xl border border-[var(--border)] bg-white p-5 shadow-[var(--shadow)] sm:p-6">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-faint)]">
              Trade name
            </p>
            <p className="mt-1 text-xl font-semibold text-[var(--ink)]">
              {business.tradeName}
            </p>
          </div>
          <span className="rounded-full bg-[var(--success-soft)] px-3 py-1 text-xs font-semibold text-[var(--success)]">
            {business.status}
          </span>
        </div>

        <dl className="mt-5 grid gap-4 sm:grid-cols-2">
          <div>
            <dt className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-faint)]">
              Legal name
            </dt>
            <dd className="mt-1 text-sm font-medium text-[var(--ink)]">
              {business.legalName}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-faint)]">
              Type
            </dt>
            <dd className="mt-1 text-sm font-medium text-[var(--ink)]">
              {business.businessType}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-faint)]">
              Location
            </dt>
            <dd className="mt-1 text-sm font-medium text-[var(--ink)]">
              {business.city}, {business.state}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-faint)]">
              GSTIN
            </dt>
            <dd className="mt-1 font-mono text-sm font-medium text-[var(--ink)]">
              {business.gstin}
            </dd>
          </div>
        </dl>
      </div>

      {isDuplicate ? (
        <div className="mt-6 space-y-4">
          <MessageBox tone="warning" title="This business is already on WeFundCo">
            Someone has already registered {business.tradeName}. If you own this
            business, verify with a GST OTP to claim the account, or contact
            support.
          </MessageBox>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Button onClick={onClaim} className="flex-1">
              Verify by OTP to claim
            </Button>
            <Button variant="secondary" onClick={onContactSupport} className="flex-1">
              Contact support
            </Button>
          </div>
          <button
            type="button"
            onClick={onNotMine}
            className="text-sm font-medium text-[var(--ink-muted)] underline-offset-4 hover:underline"
          >
            Not mine — search again
          </button>
        </div>
      ) : (
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <Button onClick={onConfirm} className="flex-1">
            Yes, continue
          </Button>
          <Button variant="secondary" onClick={onNotMine} className="flex-1">
            Not mine
          </Button>
        </div>
      )}
    </div>
  );
}
