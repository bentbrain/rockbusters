import { CSPostHogProvider } from "@/components/providers/posthog-provider";
import { SiteHeader } from "@/components/site/site-header";
import { Toaster } from "@/components/ui/toast";
import { env } from "@/lib/env";
import {
  defaultOgImageAlt,
  siteDescription,
  siteName,
  siteTitle,
} from "@/lib/seo";
import { getCurrentItem } from "@/lib/utils";
import { Analytics } from "@vercel/analytics/react";
import { SpeedInsights } from "@vercel/speed-insights/next";
import type { Metadata } from "next";
import localFont from "next/font/local";

import "./globals.css";

const gabarito = localFont({
  src: "./fonts/gabarito-latin.woff2",
  variable: "--font-gabarito",
  weight: "400 900",
});

const absoluteURL = env.FETCH_SELF_URL;

export function generateMetadata(): Metadata {
  const { dayID } = getCurrentItem();
  const ogImage = `/og?${dayID}`;

  return {
    metadataBase: new URL(absoluteURL),
    applicationName: siteName,
    title: {
      default: siteTitle,
      template: `%s | ${siteName}`,
    },
    description: siteDescription,
    alternates: {
      canonical: "/",
    },
    openGraph: {
      type: "website",
      locale: "en_US",
      url: "/",
      siteName,
      title: siteTitle,
      description: siteDescription,
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 630,
          alt: defaultOgImageAlt,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: siteTitle,
      description: siteDescription,
      images: [
        {
          url: ogImage,
          alt: defaultOgImageAlt,
        },
      ],
    },
    robots: {
      index: true,
      follow: true,
    },
    category: "game",
  };
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const shouldLoadPostHog = env.VERCEL_ENV !== "preview";
  const shouldLoadVercelAnalytics = env.VERCEL_ENV === "production";
  const { dayID } = getCurrentItem();

  return (
    <html lang="en" className={gabarito.variable}>
      <CSPostHogProvider enabled={shouldLoadPostHog}>
        <body>
          <div className="mx-auto flex min-h-svh max-w-304 flex-col px-5 lg:px-12">
            <SiteHeader dayId={dayID} />
            {children}
          </div>
          <Toaster />
          {shouldLoadVercelAnalytics && (
            <>
              <Analytics />
              <SpeedInsights />
            </>
          )}
        </body>
      </CSPostHogProvider>
    </html>
  );
}
