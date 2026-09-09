import type { Metadata, Viewport } from "next";
import { Noto_Sans, Noto_Sans_Devanagari, Noto_Sans_Ol_Chiki } from "next/font/google";
import "./globals.css";
import { RegisterSW } from "@/components/app/register-sw";
import { ThemeInit } from "@/components/app/theme-init";

/**
 * Ol Chiki (Santali) and Devanagari are not installed on most Windows and
 * Android devices, so without these the script renders as empty boxes - the
 * one failure mode this project cannot afford. next/font self-hosts them, so
 * they also work with no network.
 */
const sans = Noto_Sans({ subsets: ["latin"], variable: "--font-sans", display: "swap" });
const devanagari = Noto_Sans_Devanagari({ subsets: ["devanagari"], variable: "--font-deva", display: "swap" });
const olChiki = Noto_Sans_Ol_Chiki({ subsets: ["ol-chiki"], weight: "400", variable: "--font-olck", display: "swap" });

export const metadata: Metadata = {
  title: {
    default: "Bhasha Setu — Mother-Tongue Learning for Jharkhand",
    template: "%s · Bhasha Setu",
  },
  description:
    "AI-powered vernacular pedagogy and real-time translation for mother-tongue-based primary education in Jharkhand. Built for SIH26042.",
  applicationName: "Bhasha Setu",
  manifest: "/manifest.webmanifest",
  icons: { icon: "/icon.svg" },
};

export const viewport: Viewport = {
  themeColor: "#b4451f",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning className={`${sans.variable} ${devanagari.variable} ${olChiki.variable}`}>
      <head>
        <ThemeInit />
      </head>
      <body className="min-h-dvh antialiased">
        {children}
        <RegisterSW />
      </body>
    </html>
  );
}
