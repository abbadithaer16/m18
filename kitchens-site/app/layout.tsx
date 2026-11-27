import type { Metadata, Viewport } from "next";
import { Almarai } from "next/font/google";
import localFont from "next/font/local";

import { ServiceWorker } from "@/components/ServiceWorker";
import { businessJsonLd } from "@/lib/jsonld";
import { siteConfig } from "@/site.config";

import "./globals.css";

// Noto Kufi Arabic for headings, self-hosted through next/font: a 14 KB
// subset fixed at weight 700 (scripts/make-kufi-subset.sh) instead of
// Google's ~150 KB variable files, which slowed the first load on phones.
const kufi = localFont({
  src: "./fonts/noto-kufi-arabic-700.woff2",
  weight: "700",
  style: "normal",
  variable: "--font-kufi",
  display: "swap",
  fallback: ["Segoe UI", "Tahoma", "sans-serif"],
});

const almarai = Almarai({
  subsets: ["arabic"],
  weight: ["400", "700"],
  variable: "--font-almarai",
  display: "swap",
});

const title = `${siteConfig.name} | ${siteConfig.tagline} في عمّان`;
const ogImage = {
  url: "/images/gallery/kitchen-white-marble.jpg",
  width: 1420,
  height: 1108,
  alt: siteConfig.gallery[0].alt,
};

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.siteUrl),
  title: { default: title, template: `%s | ${siteConfig.name}` },
  description: siteConfig.description,
  applicationName: siteConfig.name,
  alternates: { canonical: "/" },
  // Demo for the owner: outputs <meta name="robots" content="noindex">.
  robots: siteConfig.noindex ? { index: false } : undefined,
  openGraph: {
    type: "website",
    locale: siteConfig.locale,
    url: "/",
    siteName: siteConfig.name,
    title,
    description: siteConfig.description,
    images: [ogImage],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description: siteConfig.description,
    images: [ogImage.url],
  },
  icons: {
    icon: [{ url: "/favicon.ico", sizes: "48x48" }, { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" }],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180" }],
  },
  appleWebApp: { capable: true, title: siteConfig.name, statusBarStyle: "default" },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#A42824",
};

/** Captures the install prompt even if it fires before React hydrates. */
const installPromptScript = `window.addEventListener('beforeinstallprompt',function(e){e.preventDefault();window.__installPrompt=e;window.dispatchEvent(new Event('installpromptready'));});`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl" className={`${kufi.variable} ${almarai.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: installPromptScript }} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(businessJsonLd()).replace(/</g, "\\u003c") }}
        />
      </head>
      <body className="min-h-dvh bg-worktop font-sans text-graphite antialiased">
        {children}
        <ServiceWorker />
      </body>
    </html>
  );
}
