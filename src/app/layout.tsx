import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { OnboardingProvider } from "@/lib/onboarding-store";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "WeFundCo - Onboarding",
  description: "WeFundCo business onboarding demo with Surepass-style GST verification",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col font-sans">
        <OnboardingProvider>{children}</OnboardingProvider>
      </body>
    </html>
  );
}
