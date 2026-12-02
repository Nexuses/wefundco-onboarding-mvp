"use client";

import { DEMO_GSTIN, DEMO_GSTIN_OPTIONS } from "@/lib/mock-data";

const DEMO = DEMO_GSTIN_OPTIONS[0] ?? {
  gstin: DEMO_GSTIN,
  label: "Nimbus Tech Solutions",
};

/** One-click WeFundCo demo: puts `29AABCU9603R1ZM` in the input via onPick. */
export function DemoGstinPicker({
  onPick,
  disabled,
}: {
  onPick: (gstin: string) => void;
  disabled?: boolean;
}) {
  return (
    <p className="mt-3 text-xs text-text-muted">
      Demo GSTIN:{" "}
      <button
        type="button"
        disabled={disabled}
        onClick={() => onPick(DEMO.gstin)}
        className="font-mono font-semibold text-primary underline underline-offset-2 transition hover:opacity-80 disabled:opacity-60"
      >
        {DEMO.gstin}
      </button>
    </p>
  );
}
