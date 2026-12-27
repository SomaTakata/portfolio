import type { Metadata } from "next";
import "@/app/globals.css";
import { siteConfig } from "@/constants/site.config";
import { NextIntlClientProvider } from "next-intl";
import { getMessages } from "next-intl/server";
import { locales, type Locale } from "@/i18n/config";
import { buildPersonJsonLd } from "@/features/ai-profile/person";
import { INTRO_SCRIPT } from "@/features/home/intro-script";

const baseMetadata: Metadata = {
  metadataBase: new URL(siteConfig.origin),
  title: siteConfig.title,
  description: siteConfig.description,
  keywords: siteConfig.keywords,
  creator: siteConfig.name,
  alternates: {
    types: { "text/plain": [{ url: "/llms.txt", title: "LLM-readable profile" }] },
  },
  icons: {
    icon: "/soma.png",
    shortcut: "/soma.png",
  },
  openGraph: {
    title: siteConfig.title,
    description: siteConfig.description,
    url: siteConfig.origin,
    siteName: siteConfig.name,
    images: [
      {
        url: siteConfig.og,
        width: 2400,
        height: 1256,
        alt: siteConfig.name,
      },
    ],
    type: "website",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    site: siteConfig.socials.x_jp,
    title: siteConfig.title,
    description: siteConfig.description,
    images: {
      url: siteConfig.og,
      width: 2400,
      height: 1256,
      alt: siteConfig.name,
    },
  },
};

export async function generateMetadata({
  params,
}: {
  params: { locale: string };
}) {
  const { locale } = await params;
  const messages = await getMessages({ locale });
  const description = messages?.home?.bio ?? siteConfig.description;
  const ogLocale = locale === "ja" ? "ja_JP" : "en_US";

  return {
    ...baseMetadata,
    description,
    openGraph: {
      ...baseMetadata.openGraph,
      description,
      locale: ogLocale,
    },
    twitter: {
      ...baseMetadata.twitter,
      description,
    },
  } as Metadata;
}

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
  children,
  params,
}: Readonly<{
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}>) {
  const { locale } = await params;
  const messages = await getMessages({ locale });

  return (
    <html lang={locale} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: INTRO_SCRIPT }} />
      </head>
      <body className="min-h-screen bg-background antialiased">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(buildPersonJsonLd(locale)).replace(
              /</g,
              "\\u003c",
            ),
          }}
        />
        <NextIntlClientProvider messages={messages} locale={locale}>
          {children}
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
