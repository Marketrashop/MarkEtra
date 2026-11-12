import type { Metadata, Viewport } from "next";
import {
  Geist,
  Poppins,
} from "next/font/google";

import "./globals.css";

import {
  AppSearch,
} from "@/components/AppSearch";
import AppProvider from "@/components/providers/AppProvider";
import { AppPreloader } from "@/components/ui/Preloader";
import AppToaster from "@/components/ui/AppToaster";
import ThemeColorSync from "@/components/ui/ThemeColorSync";
import { SITE } from "@/constants/site";
import { cn } from "@/lib/utils";
import NavigationLoaderProvider from "@/components/ui/Preloader/NavigationLoaderProvider";
import MetaPixel from "@/components/MetaPixel";
import LiveChat from "@/components/help/LiveChat";

const geist = Geist({
  subsets: ["latin"],
  variable: "--font-sans",
});

const poppins = Poppins({
  subsets: ["latin"],
  weight: [
    "300",
    "400",
    "500",
    "600",
    "700",
    "800",
  ],
  variable:
    "--font-poppins",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://marketra.shop"),

  title: {
    default: "MarkEtra",
    template: "%s | MarkEtra",
  },

  description: SITE.description,

  openGraph: {
    type: "website",
    url: "https://marketra.shop",
    siteName: "MarkEtra",
    locale: "en_NG",
    title: "MarkEtra",
    description: SITE.description,
    images: [
      {
        url: "/assets/images/og-image.png",
        width: 1200,
        height: 630,
        type: "image/png",
        alt: "MarkEtra online marketplace",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",
    title: "MarkEtra",
    description: SITE.description,
    images: [
      {
        url: "/assets/images/og-image.png",
        alt: "MarkEtra online marketplace",
      },
    ],
  },
};

// Blue is the default theme, so the server-rendered value is the blue
// background. ThemeColorSync rewrites it whenever the theme changes.
export const viewport: Viewport = {
  themeColor: "#101946",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={cn(
        "font-sans",
        geist.variable,
      )}
    >
      <head>
        <link
          rel="preload"
          as="image"
          href="/assets/images/home/hero-background-blue-mobile.webp"
          media="(max-width: 768px)"
          fetchPriority="high"
        />
        <link
          rel="preload"
          as="image"
          href="/assets/images/home/hero-background-blue.webp"
          media="(min-width: 769px)"
          fetchPriority="high"
        />
      </head>

      <body
        className={`${poppins.variable} antialiased`}
      >
        <MetaPixel />

        <AppProvider>
          <ThemeColorSync />

          <NavigationLoaderProvider>
            <AppSearch />

            <AppPreloader>
              {children}
              <LiveChat />
            </AppPreloader>

            <AppToaster />
          </NavigationLoaderProvider>
        </AppProvider>
      </body>

    </html>
  );
}