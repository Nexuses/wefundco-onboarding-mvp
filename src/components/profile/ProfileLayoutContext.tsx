"use client";

import { createContext, useContext } from "react";
import type { OnboardingRole } from "@/lib/onboarding.config";

/**
 * Shared by the profile shell and the step forms.
 * Step forms render their Previous/Next buttons into the shell's sticky footer
 * (`footerEl`), the same way the Nuxt app does with Teleport.
 */
export type ProfileLayoutValue = {
  role: OnboardingRole;
  /** Left column of the sticky footer (Previous / Next) */
  footerEl: HTMLElement | null;
  /** Right column of the sticky footer (Save Company Description) */
  saveEl: HTMLElement | null;
  isFirst: boolean;
  isLast: boolean;
  onPrev: () => void;
};

export const ProfileLayoutContext = createContext<ProfileLayoutValue | null>(
  null,
);

export function useProfileLayout() {
  return useContext(ProfileLayoutContext);
}
