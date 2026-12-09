import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const description =
  "Spend less time planning, more time exploring. Citrip builds a smart, optimized local itinerary from your interests, budget, time and travel style — in seconds.";

export const metadata: Metadata = {
  // Link previews need absolute image URLs; this makes Next build them from
  // the canonical domain rather than whichever host served the page.
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || "https://citrip.app"
  ),
  title: "Citrip — Your AI city companion",
  description,
  openGraph: {
    title: "Citrip — Your AI city companion",
    description,
    siteName: "Citrip",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Citrip — Your AI city companion",
    description,
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={inter.variable}>
      <body>
        {children}
        <Analytics />
      </body>
    </html>
  );
}
