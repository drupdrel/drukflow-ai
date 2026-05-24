import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import AppShell from "@/components/layout/AppShell";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "https://drukflow.vercel.app";

export const viewport: Viewport = {
  themeColor: "#06b6d4",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(APP_URL),
  title: {
    default: "DrukFlow AI — Hydropower Forecasting for Bhutan",
    template: "%s | DrukFlow AI",
  },
  description:
    "AI-powered hydropower generation forecasting platform for Bhutan. Uses Random Forest ML trained on rainfall, riverflow, and seasonal hydrological patterns to predict monthly generation (GWh).",
  keywords: [
    "hydropower",
    "Bhutan",
    "AI forecasting",
    "Random Forest",
    "rainfall prediction",
    "riverflow",
    "energy analytics",
    "Wang Chhu",
    "machine learning",
    "GWh prediction",
  ],
  authors: [{ name: "DrukFlow AI" }],
  creator: "DrukFlow AI",
  manifest: "/manifest.json",
  icons: {
    icon: [
      { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
      { url: "/icons/icon.svg", type: "image/svg+xml" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180" }],
    shortcut: "/favicon-32x32.png",
  },
  openGraph: {
    type: "website",
    url: APP_URL,
    title: "DrukFlow AI — Hydropower Forecasting for Bhutan",
    description:
      "Predict monthly hydropower generation for Bhutan's river basins using AI. Random Forest model trained on hydrological data — rainfall, riverflow, and seasonal patterns.",
    siteName: "DrukFlow AI",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "DrukFlow AI — AI-Powered Hydropower Forecasting for Bhutan",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "DrukFlow AI — Hydropower Forecasting for Bhutan",
    description:
      "AI-powered hydropower generation forecasting for Bhutan's river basins. Random Forest ML · R² = 0.94+",
    images: ["/og-image.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.variable} font-sans antialiased`}>
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
