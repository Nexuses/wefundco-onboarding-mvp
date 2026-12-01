"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect } from "react";
import { isValidRole } from "@/lib/onboarding.config";

/** Hub removed — all section fields live in the linear form. */
export function CompleteProfileClient() {
  const params = useParams();
  const router = useRouter();
  const roleParam = String(params.role || "");

  useEffect(() => {
    if (!isValidRole(roleParam)) router.replace("/onboarding/start");
    else router.replace(`/onboarding/${roleParam}/company`);
  }, [roleParam, router]);

  return (
    <div className="min-h-screen flex items-center justify-center text-sm text-text-body">
      Loading…
    </div>
  );
}
