import type { Metadata } from "next";
import type { ReactNode } from "react";
import { AppProviders } from "@/components/layout/AppProviders";
import { AppShell } from "@/components/layout/AppShell";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Chess Drill Studio | Openings, Vision & Endgame Trainer",
    template: "%s | Chess Drill Studio",
  },
  description:
    "Interactive chess training web application for board coordinate vision, 20 core White and Black opening lines, and fundamental endgame techniques.",
  openGraph: {
    title: "Chess Drill Studio",
    description:
      "Master 20 essential openings, blindfold board coordinates, and classic chess endgames.",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-stone-50 font-sans text-stone-900 antialiased">
        <AppProviders>
          <AppShell>{children}</AppShell>
        </AppProviders>
      </body>
    </html>
  );
}
