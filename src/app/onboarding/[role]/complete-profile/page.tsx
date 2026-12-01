import { Suspense } from "react";
import { CompleteProfileClient } from "./complete-profile-client";

export default function CompleteProfilePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center text-sm text-text-body">
          Loading…
        </div>
      }
    >
      <CompleteProfileClient />
    </Suspense>
  );
}
