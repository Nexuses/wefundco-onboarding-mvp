"use client";

import { DEMO_GSTIN_OPTIONS } from "@/lib/mock-data";

const DEMO = DEMO_GSTIN_OPTIONS[0];

/** Single demo GSTIN chip - real GSTINs can still be typed in the field above. */
export function DemoGstinPicker({
  onPick,
  disabled,
}: {
  onPick: (gstin: string) => void;
  disabled?: boolean;
}) {
  if (!DEMO) return null;

  return (
    <div className="mt-3">
      <p className="text-xs text-text-muted">
        Demo GSTIN (or paste a real one above)
      </p>
      <div className="mt-2">
        <button
          type="button"
          disabled={disabled}
          onClick={() => onPick(DEMO.gstin)}
          className="rounded-lg border border-neutral-border-soft bg-white px-2.5 py-1.5 text-left transition hover:border-primary hover:bg-primary-surface-Soft/40 disabled:opacity-60"
        >
          <span className="block font-mono text-[11px] font-semibold text-text-title">
            {DEMO.gstin}
          </span>
          <span className="block text-[10px] text-text-muted">{DEMO.label}</span>
        </button>
      </div>
    </div>
  );
}
