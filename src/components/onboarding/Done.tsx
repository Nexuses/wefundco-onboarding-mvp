"use client";

import { Button, MessageBox } from "@/components/ui";

interface DoneProps {
  tradeName: string;
  gstVerified: boolean;
  noGst: boolean;
  skippedOtp: boolean;
  mcaOrderId?: string;
  onRestart: () => void;
}

export function Done({
  tradeName,
  gstVerified,
  noGst,
  skippedOtp,
  mcaOrderId,
  onRestart,
}: DoneProps) {
  return (
    <div className="animate-fade-up text-center sm:text-left">
      <p className="text-sm font-semibold uppercase tracking-wider text-[var(--success)]">
        You&apos;re in
      </p>
      <h1 className="mt-2 font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight text-[var(--ink)] sm:text-4xl">
        Welcome{tradeName ? `, ${tradeName}` : ""}
      </h1>
      <p className="mt-3 max-w-md text-[var(--ink-muted)] leading-relaxed">
        Your WeFundCo profile is ready. Next up: explore funding matches and
        complete any remaining checks.
      </p>

      <div className="mt-8 space-y-3 text-left">
        {gstVerified ? (
          <MessageBox tone="success" title="GST-verified">
            Ownership confirmed via GST OTP. Investors can trust this badge.
          </MessageBox>
        ) : noGst ? (
          <MessageBox tone="info" title="No GST on file">
            You can add a GSTIN later if you register one.
          </MessageBox>
        ) : skippedOtp ? (
          <MessageBox tone="warning" title="Reminder on your dashboard">
            GST verification was skipped. A gentle reminder will appear until
            you verify — it takes about 30 seconds.
          </MessageBox>
        ) : (
          <MessageBox tone="info">
            Profile saved without GST verification.
          </MessageBox>
        )}

        {mcaOrderId ? (
          <MessageBox tone="info" title="Documents on the way">
            MCA documents are being fetched in the background. We&apos;ll notify
            you when they&apos;re ready — or you can upload them yourself.
          </MessageBox>
        ) : null}
      </div>

      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <Button className="sm:flex-1" onClick={() => window.location.reload()}>
          Go to dashboard
        </Button>
        <Button variant="secondary" className="sm:flex-1" onClick={onRestart}>
          Start over (demo)
        </Button>
      </div>
    </div>
  );
}
