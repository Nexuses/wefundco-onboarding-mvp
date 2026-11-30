"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { Button, FieldError, Input, MessageBox, Spinner } from "@/components/ui";
import type { GstBusiness, NameSearchMatch } from "@/lib/types";
import { isGstinFormat } from "@/lib/types";

interface FindBusinessProps {
  onFound: (business: GstBusiness, duplicate: boolean, consentId: string) => void;
  onNoGst: () => void;
  onManual: (message?: string) => void;
  onPickMatch: (gstin: string, consentId: string) => void;
}

export function FindBusiness({
  onFound,
  onNoGst,
  onManual,
  onPickMatch,
}: FindBusinessProps) {
  const [query, setQuery] = useState("");
  const [consent, setConsent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [matches, setMatches] = useState<NameSearchMatch[]>([]);
  const [consentId, setConsentId] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const [typingPending, setTypingPending] = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);

    const q = query.trim();
    if (!q || q.length < 3 || isGstinFormat(q) || q.length === 15) {
      setMatches([]);
      setTypingPending(false);
      return;
    }

    // Live name suggestions as the user types (requires consent first)
    if (!consent) return;

    setTypingPending(true);
    debounceRef.current = setTimeout(async () => {
      try {
        const res = await fetch("/api/search", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ query: q, consent: true }),
        });
        const data = await res.json();
        if (data.mode === "name") {
          setMatches(data.matches ?? []);
          if (data.consentId) setConsentId(data.consentId);
        }
      } catch {
        // Silent — suggestions are best-effort
      } finally {
        setTypingPending(false);
      }
    }, 350);

    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [query, consent]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const q = query.trim();
    if (!q) {
      setError("Enter your GSTIN or company name to continue.");
      return;
    }
    if (!consent) {
      setError(
        "Please agree to us fetching and storing your business details to continue.",
      );
      return;
    }

    startTransition(async () => {
      try {
        const res = await fetch("/api/search", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ query: q, consent: true }),
        });
        const data = await res.json();

        if (!res.ok && data.canManual) {
          onManual(data.error);
          return;
        }

        if (data.consentId) setConsentId(data.consentId);

        if (data.mode === "gstin") {
          if (!data.business) {
            if (data.canManual) {
              onManual(data.error);
              return;
            }
            setError(data.error ?? "We couldn't find that GSTIN.");
            return;
          }
          onFound(
            data.business,
            Boolean(data.duplicate),
            data.consentId ?? consentId ?? "",
          );
          return;
        }

        // Name mode from explicit submit
        if (!data.matches?.length) {
          setError(
            data.error ??
              "We couldn't find that business. Try your GSTIN, or fill in your details.",
          );
          setMatches([]);
          return;
        }
        setMatches(data.matches);
      } catch {
        onManual(
          "We couldn't fetch your details right now. Please fill them in, it takes a minute.",
        );
      }
    });
  }

  return (
    <div className="animate-fade-up">
      <h1
        className="font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight text-[var(--ink)] sm:text-4xl"
      >
        Find your business
      </h1>
      <p className="mt-3 max-w-md text-[var(--ink-muted)] leading-relaxed">
        Enter your GSTIN or company name. We&apos;ll pull the official details so
        you barely have to type.
      </p>

      <form onSubmit={handleSubmit} className="mt-8 space-y-5">
        <div>
          <Input
            id="business-search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setError(null);
            }}
            placeholder="Enter your GSTIN or company name"
            autoComplete="organization"
            autoFocus
            aria-label="GSTIN or company name"
          />
          <FieldError>{error}</FieldError>
        </div>

        <label className="flex items-start gap-3 text-sm text-[var(--ink-muted)] cursor-pointer">
          <input
            type="checkbox"
            checked={consent}
            onChange={(e) => setConsent(e.target.checked)}
            className="mt-1 h-4 w-4 rounded border-[var(--border)] accent-[var(--brand)]"
          />
          <span>
            I agree to WeFundCo fetching and storing my business registry data
            to complete onboarding.{" "}
            <span className="text-[var(--ink-faint)]">(required under DPDP)</span>
          </span>
        </label>

        <Button type="submit" disabled={pending} className="w-full sm:w-auto">
          {pending ? (
            <>
              <Spinner /> Looking up…
            </>
          ) : (
            "Continue"
          )}
        </Button>
      </form>

      {(matches.length > 0 || typingPending) && (
        <div className="mt-6 animate-fade-up-delay">
          <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-[var(--ink-faint)]">
            Matching businesses
          </p>
          {typingPending && matches.length === 0 ? (
            <div className="space-y-2">
              <div className="h-16 rounded-xl loading-shimmer" />
              <div className="h-16 rounded-xl loading-shimmer" />
            </div>
          ) : (
            <ul className="space-y-2">
              {matches.map((m) => (
                <li key={m.gstin}>
                  <button
                    type="button"
                    onClick={() =>
                      onPickMatch(m.gstin, consentId ?? "")
                    }
                    className="w-full rounded-xl border border-[var(--border)] bg-white px-4 py-3 text-left transition hover:border-[var(--brand)] hover:shadow-md"
                  >
                    <div className="font-semibold text-[var(--ink)]">
                      {m.tradeName}
                    </div>
                    <div className="mt-0.5 text-sm text-[var(--ink-muted)]">
                      {m.legalName}
                    </div>
                    <div className="mt-1 text-xs text-[var(--ink-faint)]">
                      {m.city}, {m.state} · {m.gstin}
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      <div className="mt-8 border-t border-[var(--border)] pt-6">
        <button
          type="button"
          onClick={onNoGst}
          className="text-sm font-medium text-[var(--brand)] underline-offset-4 hover:underline"
        >
          I don&apos;t have a GST number
        </button>
        <p className="mt-2 text-xs text-[var(--ink-faint)]">
          Angels, foreign investors, and early startups can still join.
        </p>
      </div>

      <div className="mt-6">
        <MessageBox tone="info" title="Try it with demo data">
          Search <strong>Nimbus</strong>, <strong>GreenLeaf</strong>, or paste{" "}
          <code className="rounded bg-white/60 px-1">29AABCU9603R1ZM</code>.
          GreenLeaf is already registered — use it to try the claim flow.
        </MessageBox>
      </div>
    </div>
  );
}
