"use client";

import { useState } from "react";
import type { GstBusiness, NameSearchMatch } from "@/lib/types";
import { FieldInput, FieldLabel } from "./FormControls";
import { OnboardingFooter } from "./OnboardingFooter";

const NOT_FOUND =
  "We couldn't find that business. Try your GSTIN, or fill in your details.";
const FETCH_FAILED =
  "We couldn't fetch your details right now. Please fill them in, it takes a minute.";

/** Screen 1 – find your business by GSTIN or company name. */
export function FindBusiness({
  initialQuery = "",
  onFound,
  onNoGst,
}: {
  initialQuery?: string;
  onFound: (business: GstBusiness, duplicate: boolean) => void;
  onNoGst: () => void;
}) {
  const [query, setQuery] = useState(initialQuery);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [matches, setMatches] = useState<NameSearchMatch[]>([]);
  const [canFallback, setCanFallback] = useState(false);

  function fail(message: string) {
    setError(message);
    setCanFallback(true);
  }

  async function search() {
    const q = query.trim();
    setError(null);
    setMatches([]);
    setCanFallback(false);
    if (!q) {
      setError("Enter your GSTIN or company name to continue.");
      return;
    }

    setLoading(true);
    try {
      // Consent line under the button counts as consent for this lookup.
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

  return (
    <div className="w-full max-w-[768px] mx-auto text-center">
      <h2 className="text-2xl font-semibold text-text-title tracking-[-0.48px] text-center">
        Find your business
      </h2>
      <p className="mt-2 text-sm font-medium text-text-body leading-[22px] text-center text-balance">
        Enter your GSTIN or company name. We&apos;ll pull your details from the
        GST registry, so you don&apos;t have to type them in.
      </p>

      <div className="mt-8 mx-auto max-w-[480px] text-left">
        <FieldLabel required>GSTIN or company name</FieldLabel>
        <FieldInput
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setError(null);
            setMatches([]);
            setCanFallback(false);
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              search();
            }
          }}
          placeholder="e.g. 29AABCU9603R1ZM or Acme Private Limited"
          error={error ?? undefined}
          autoFocus
          autoComplete="off"
        />
        <p className="mt-2 text-xs text-text-muted">
          Demo: try <span className="font-mono">29AABCU9603R1ZM</span>
        </p>
      </div>

      {matches.length > 0 ? (
        <div className="mt-6 mx-auto max-w-[480px] text-left">
          <p className="text-sm font-medium text-text-title mb-3">
            Pick your business
          </p>
          <ul className="flex flex-col gap-2">
            {matches.map((m) => (
              <li key={m.gstin}>
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => pick(m.gstin)}
                  className="w-full text-left rounded-md border border-neutral-border-soft bg-white px-4 py-3 hover:border-primary transition-colors disabled:opacity-60"
                >
                  <div className="text-sm font-semibold text-text-title">
                    {m.tradeName || m.legalName}
                  </div>
                  <div className="mt-0.5 text-xs text-text-body">
                    {[m.city, m.state].filter(Boolean).join(", ")} ·{" "}
                    <span className="font-mono">{m.gstin}</span>
                  </div>
                </button>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {canFallback ? (
        <div className="mt-6 mx-auto max-w-[480px] text-left">
          <button
            type="button"
            onClick={onNoGst}
            className="text-sm font-medium text-primary underline underline-offset-4"
          >
            Fill in my details manually
          </button>
        </div>
      ) : null}

      <div className="mt-6 mx-auto max-w-[480px] text-left">
        <button
          type="button"
          onClick={onNoGst}
          className="text-sm font-medium text-primary underline underline-offset-4"
        >
          I don&apos;t have a GST number
        </button>
      </div>

      <p className="mt-6 text-xs text-text-body leading-5 mx-auto max-w-[480px] text-left">
        By continuing, you agree that WeFundCo can fetch and store your business
        details from the GST registry.
      </p>

      <OnboardingFooter
        showBack={false}
        nextLabel={loading ? "Please wait" : "Find my business"}
        disableNext={loading || !query.trim()}
        onNext={search}
      />
    </div>
  );
}
