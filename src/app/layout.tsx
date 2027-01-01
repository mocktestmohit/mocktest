import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Inter } from "next/font/google";
import "./globals.css";
import { BRAND_NAME, BRAND_TAGLINE } from "@/lib/brand";

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-heading",
  subsets: ["latin"],
  weight: ["600", "700", "800"],
});

const inter = Inter({
  variable: "--font-body",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://testpicker.online";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  verification: {
    google: "YvdVvTbXJClGWGTf5WqRLMcPkvZnCXtdI2fHuhzeI7Y",
  },
  title: {
    default: `${BRAND_NAME} — Free Management Mock Tests (CMAT 2027, Feb MAT, MAH MBA CET, CUET PG, SRCC GBO)`,
    template: `%s | ${BRAND_NAME}`,
  },
  description: `${BRAND_TAGLINE} Practice free computer-based mock tests for CMAT 2027, Feb MAT, MAH MBA CET, CUET PG, and SRCC GBO with instant scorecards.`,
  keywords: [
    "CMAT 2027 mock test",
    "Feb MAT mock test",
    "MAH MBA CET mock test",
    "CUET PG mock test",
    "SRCC GBO mock test",
    "free management mock test",
    "MBA entrance mock test India",
    "computer based mock test",
  ],
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: SITE_URL,
    siteName: BRAND_NAME,
    title: `${BRAND_NAME} — Free Management Mock Tests`,
    description: BRAND_TAGLINE,
  },
  twitter: {
    card: "summary_large_image",
    title: `${BRAND_NAME} — Free Management Mock Tests`,
    description: BRAND_TAGLINE,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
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
      className={`${plusJakarta.variable} ${inter.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-white text-[#0B1020] flex flex-col">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify([
              {
                "@context": "https://schema.org",
                "@type": "Organization",
                name: BRAND_NAME,
                url: SITE_URL,
              },
              {
                "@context": "https://schema.org",
                "@type": "WebSite",
                name: BRAND_NAME,
                url: SITE_URL,
                description: BRAND_TAGLINE,
                potentialAction: {
                  "@type": "SearchAction",
                  target: `${SITE_URL}/mock-tests?q={search_term_string}`,
                  "query-input": "required name=search_term_string",
                },
              },
            ]),
          }}
        />
        {children}
      </body>
    </html>
  );
}
