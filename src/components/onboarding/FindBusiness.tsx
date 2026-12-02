"use client";

import { useState } from "react";
import type { GstBusiness, NameSearchMatch } from "@/lib/types";
import {
  BasicDetails,
  type BasicDetailsValues,
} from "./BasicDetails";
import { DemoGstinPicker } from "./DemoGstinPicker";
import { PrimaryButton, StepCard } from "./StepCard";

const NOT_FOUND =
  "We couldn't find that business. Try your GSTIN, or fill in your details.";
const FETCH_FAILED =
  "We couldn't fetch your details right now. Please fill them in, it takes a minute.";

/** Screen 1 - find your business by GSTIN or company name. */
export function FindBusiness({
  initialQuery = "",
  initialBasics,
  onFound,
  onNoGstContinue,
}: {
  initialQuery?: string;
  initialBasics?: Partial<BasicDetailsValues>;
  onFound: (business: GstBusiness, duplicate: boolean) => void;
  /** Called after the inline no-GST basic details form is submitted. */
  onNoGstContinue: (values: BasicDetailsValues) => void;
}) {
  const [query, setQuery] = useState(initialQuery);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [matches, setMatches] = useState<NameSearchMatch[]>([]);
  const [canFallback, setCanFallback] = useState(false);
  const [showBasics, setShowBasics] = useState(false);

  function fail(message: string) {
    setError(message);
    setCanFallback(true);
  }

  function resetResults() {
    setError(null);
    setMatches([]);
    setCanFallback(false);
  }

  async function search() {
    const q = query.trim();
    resetResults();
    if (!q) {
      setError("Enter your GSTIN or company name to continue.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: q, consent: true }),
      });
      const data = await res.json();

      if (data.mode === "gstin") {
        if (data.business) {
          onFound(data.business, Boolean(data.duplicate));
          return;
        }
        fail(data.error ?? NOT_FOUND);
        return;
      }

      if (Array.isArray(data.matches) && data.matches.length > 0) {
        setMatches(data.matches);
      } else {
        fail(data.error ?? NOT_FOUND);
      }
    } catch {
      fail(FETCH_FAILED);
    } finally {
      setLoading(false);
    }
  }

  async function pick(gstin: string) {
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/gstin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ gstin }),
      });
      const data = await res.json();
      if (data.business) {
        onFound(data.business, Boolean(data.duplicate));
        return;
      }
      fail(data.error ?? FETCH_FAILED);
    } catch {
      fail(FETCH_FAILED);
    } finally {
      setLoading(false);
    }
  }

  if (showBasics) {
    return (
      <StepCard
        title="Tell us a few basics"
        subtitle="No GST is fine. Share a couple of details so we can set up your profile, then you'll land on the dashboard."
      >
        <BasicDetails
          embedded
          initial={initialBasics}
          onBack={() => setShowBasics(false)}
          onContinue={onNoGstContinue}
        />
      </StepCard>
    );
  }

  return (
    <StepCard
      title="Find your business"
      subtitle="Enter a real GSTIN or company name, or pick a demo GSTIN below. We'll pull your details from the GST registry when available."
    >
      <div className="mx-auto max-w-[480px] text-left">
        <label
          htmlFor="business-query"
          className="mb-2 block text-sm font-medium text-text-title"
        >
          GSTIN or company name <span className="text-text-error">*</span>
        </label>

        <div className="relative">
          <svg
            className="pointer-events-none absolute left-4 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-text-muted"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            strokeLinecap="round"
            aria-hidden
          >
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" />
          </svg>
          <input
            id="business-query"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              resetResults();
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                search();
              }
            }}
            placeholder="Enter GSTIN or company name"
            autoFocus
            autoComplete="off"
            className={`h-12 w-full rounded-xl border bg-white pl-11 pr-4 text-[15px] text-text-title placeholder:text-text-muted outline-none transition hover:border-primary/60 focus:border-primary focus:ring-4 focus:ring-primary/15 ${
              error ? "border-text-error" : "border-neutral-border-soft"
            }`}
          />
        </div>

        {error ? (
          <p className="mt-2 text-xs font-medium text-text-error">{error}</p>
        ) : null}

        <DemoGstinPicker
          disabled={loading}
          onPick={(gstin) => {
            setQuery(gstin);
            void pick(gstin);
          }}
        />

        {matches.length > 0 ? (
          <div className="mt-6">
            <p className="mb-3 text-sm font-medium text-text-title">
              Pick your business
            </p>
            <ul className="flex flex-col gap-2">
              {matches.map((m) => (
                <li key={m.gstin}>
                  <button
                    type="button"
                    disabled={loading}
                    onClick={() => pick(m.gstin)}
                    className="flex w-full items-center justify-between gap-3 rounded-xl border border-neutral-border-soft bg-white px-4 py-3 text-left transition hover:border-primary hover:bg-primary-surface-Soft/40 disabled:opacity-60"
                  >
                    <span>
                      <span className="block text-sm font-semibold text-text-title">
                        {m.tradeName || m.legalName}
                      </span>
                      <span className="mt-0.5 block text-xs text-text-body">
                        {[m.city, m.state].filter(Boolean).join(", ")} ·{" "}
                        <span className="font-mono">{m.gstin}</span>
                      </span>
                    </span>
                    <span className="text-primary">→</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        <div className="mt-6">
          <PrimaryButton onClick={search} disabled={loading || !query.trim()}>
            {loading ? "Please wait…" : "Find my business"}
            {!loading ? <span aria-hidden>→</span> : null}
          </PrimaryButton>
        </div>

        {canFallback ? (
          <div className="mt-4 rounded-xl bg-neutral-surface-subtle/60 p-4 text-center">
            <p className="text-sm text-text-body">
              Can&apos;t find it? You can enter your details by hand.
            </p>
            <button
              type="button"
              onClick={() => setShowBasics(true)}
              className="mt-2 text-sm font-medium text-primary underline underline-offset-4"
            >
              Fill in my details manually
            </button>
          </div>
        ) : null}

        <div className="mt-6 flex items-center gap-3 text-xs uppercase tracking-wider text-text-muted">
          <span className="h-px flex-1 bg-neutral-border-soft" />
          or
          <span className="h-px flex-1 bg-neutral-border-soft" />
        </div>
        <button
          type="button"
          onClick={() => setShowBasics(true)}
          className="mt-4 w-full text-center text-sm font-medium text-primary underline underline-offset-4"
        >
          I don&apos;t have a GST number
        </button>

        <div className="mt-8 flex items-start gap-3 rounded-xl bg-neutral-surface-subtle/60 p-4">
          <svg
            width={16}
            height={16}
            viewBox="0 0 24 24"
            fill="none"
            stroke="#1895B2"
            strokeWidth={2.2}
            strokeLinecap="round"
            strokeLinejoin="round"
            className="mt-0.5 shrink-0"
            aria-hidden
          >
            <path d="M20 6 9 17l-5-5" />
          </svg>
          <p className="text-xs leading-5 text-text-body">
            By continuing, you agree that WeFundCo can fetch and store your
            business details from the GST registry.
          </p>
        </div>
      </div>
    </StepCard>
  );
}
