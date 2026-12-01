"use client";

import type { GstBusiness } from "@/lib/types";

/** Screen 2 – "Is this you?" with the registry card and a duplicate check. */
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

  return (
    <div className="w-full max-w-[768px] mx-auto text-center">
      <h2 className="text-2xl font-semibold text-text-title tracking-[-0.48px] text-center">
        Is this you?
      </h2>
      <p className="mt-2 text-sm font-medium text-text-body leading-[22px] text-center text-balance">
        Confirm these registry details before we continue.
      </p>

      <div className="mt-8 rounded-md border border-neutral-border-soft bg-white p-6 shadow-[0_10px_14px_0_rgba(15,42,81,0.03)] text-left">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-text-muted">
              Trade name
            </p>
            <p className="mt-1 text-xl font-semibold text-text-title">
              {business.tradeName || business.legalName}
            </p>
          </div>
          {business.status ? (
            <span className="rounded-full bg-[#E7F7EE] px-3 py-1 text-xs font-semibold text-[#0F7A43]">
              {business.status}
            </span>
          ) : null}
        </div>

        <dl className="mt-5 grid gap-4 sm:grid-cols-2">
          <Detail label="Legal name" value={business.legalName} />
          <Detail label="Type" value={business.businessType} />
          <Detail label="Location" value={location || "—"} />
          <Detail label="GSTIN" value={business.gstin} mono />
        </dl>
      </div>

      {isDuplicate ? (
        <div className="mt-6 rounded-md border border-[#F5D08A] bg-[#FFF7E6] p-5 text-left">
          <p className="text-sm font-semibold text-text-title">
            This business is already on WeFundCo
          </p>
          <p className="mt-1 text-sm text-text-body leading-[22px]">
            If you own this business, verify with a GST code to claim the
            account. Otherwise, contact support.
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onClaim}
              className="rounded-xs bg-primary px-md py-3xs text-sm font-medium text-text-inverse hover:bg-opacity-90"
            >
              Verify to claim
            </button>
            <a
              href="mailto:support@wefundco.com?subject=Access%20to%20my%20GST%20business"
              className="text-sm font-medium text-primary underline underline-offset-4"
            >
              Contact support
            </a>
          </div>
        </div>
      ) : null}

      <div className="mt-14 pb-10">
        <div className="border-t border-[#E6EEF3] pt-6 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onNotMine}
            className="rounded-xs border border-neutral-border-subtle bg-white px-md py-3xs text-sm font-medium text-text-title hover:bg-neutral-surface-subtle transition-colors"
          >
            Not mine — search again
          </button>
          {isDuplicate ? null : (
            <button
              type="button"
              onClick={onConfirm}
              className="rounded-xs bg-primary px-md py-3xs text-sm font-medium text-text-inverse hover:bg-opacity-90 transition-opacity"
            >
              Yes, continue
            </button>
          )}
        </div>
      </div>
    </div>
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
    <div>
      <dt className="text-xs font-medium uppercase tracking-wider text-text-muted">
        {label}
      </dt>
      <dd
        className={`mt-1 text-sm font-medium text-text-title break-words ${
          mono ? "font-mono" : ""
        }`}
      >
        {value}
      </dd>
    </div>
  );
}
