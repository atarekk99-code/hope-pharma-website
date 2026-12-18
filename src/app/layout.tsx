import type { Metadata } from "next";
import { Inter, Poppins } from "next/font/google";
import "./globals.css";
import { site } from "@/lib/site";

const body = Inter({
  subsets: ["latin"],
  variable: "--font-body",
  display: "swap",
});

const display = Poppins({
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  variable: "--font-display",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(`https://${site.domain}`),
  title: {
    default: "HOPE Pharma | Regulatory, Warehousing & 3PL Services in the UAE",
    template: "%s | HOPE Pharma",
  },
  description: site.description,
  keywords: [
    "HOPE Pharma",
    "UAE pharmaceutical services",
    "regulatory affairs",
    "product registration",
    "MOHAP",
    "EDE",
    "pharmaceutical warehousing",
    "3PL",
    "Dubai",
  ],
  openGraph: {
    title: "HOPE Pharma | Your strategic partner in the UAE",
    description: site.description,
    url: `https://${site.domain}`,
    siteName: site.name,
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${body.variable} ${display.variable}`}>
      <body>{children}</body>
    </html>
  );
}
