import { Suspense } from "react";
import { SectionClient } from "./section-client";

export default function DashboardSectionPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center text-sm text-text-body">
          Loading…
        </div>
      }
    >
      <SectionClient />
    </Suspense>
  );
}
