import type { Metadata } from "next";
import { Suspense } from "react";
import "./globals.css";
import { KitchenProvider } from "@/context/KitchenContext";
import { AppShell } from "@/components/AppShell";

// Self-contained font fallback definition allowing reliable offline builds
const geist = { variable: "font-sans" };
const geistMono = { variable: "font-mono" };

export const metadata: Metadata = {
  title: "BiteKeep | Keep every bite fresh.",
  description:
    "Voice-first kitchen intelligence to track groceries, monitor expiry dates, reduce food waste, and discover recipes from ingredients you already own.",
  openGraph: {
    title: "BiteKeep | Voice-First Kitchen Intelligence",
    description:
      "Track groceries by speaking, monitor expiry dates automatically, and cook with what you already have.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`h-full antialiased ${geist.variable} ${geistMono.variable}`}
    >
      <body className="min-h-full text-[#1B1B1B] selection:bg-[#E41D2D] selection:text-white">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-xl focus:bg-[#1B1B1B] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white focus:shadow-lg"
        >
          Skip to main content
        </a>
        <KitchenProvider>
          <Suspense
            fallback={<div className="min-h-screen bg-[#EAE4DC]" />}
          >
            <AppShell>{children}</AppShell>
          </Suspense>
        </KitchenProvider>
      </body>
    </html>
  );
}
