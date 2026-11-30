import Image from "next/image";
import { OnboardingWizard } from "@/components/onboarding/OnboardingWizard";

export default function Home() {
  return (
    <div className="flex flex-1 flex-col">
      <header className="sticky top-0 z-20 flex items-center bg-transparent px-5 py-5 sm:px-8 sm:py-6">
        <Image
          src="/wefundco-logo.png"
          alt="WeFundCo"
          width={731}
          height={215}
          priority
          className="h-11 w-auto sm:h-14"
        />
      </header>
      <div className="flex flex-1 flex-col px-4 pb-10 pt-6 sm:px-6 sm:pb-14 sm:pt-8">
        <OnboardingWizard />
      </div>
    </div>
  );
}
