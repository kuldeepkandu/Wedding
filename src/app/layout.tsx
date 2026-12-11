import type { Metadata, Viewport } from "next";
import type { CSSProperties, ReactNode } from "react";
import "./globals.css";
import { fontClassNames, resolveFont } from "@/lib/fonts";
import { fill, wedding } from "@/lib/wedding-config";

const { site, theme } = wedding;

export function generateMetadata(): Metadata {
  const title = fill(site.share?.title ?? site.title);
  const description = fill(site.share?.description ?? site.description);
  const image = site.share?.image ?? site.ogImage;

  return {
    metadataBase: new URL(site.url ?? "http://localhost:3000"),
    title: fill(site.title),
    description: fill(site.description),
    keywords: site.keywords,
    icons: site.favicon ? { icon: site.favicon } : undefined,
    openGraph: {
      type: "website",
      title,
      description,
      url: site.url,
      siteName: fill(site.title),
      locale: site.locale,
      images: image ? [{ url: image, width: 1200, height: 630 }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      site: site.share?.twitterHandle || undefined,
      images: image ? [image] : undefined,
    },
  };
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: site.themeColor ?? theme.primaryColor,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  const style = {
    "--c-primary": theme.primaryColor,
    "--c-secondary": theme.secondaryColor,
    "--c-bg": theme.backgroundColor,
    "--c-surface": theme.surfaceColor ?? "#ffffff",
    "--c-text": theme.textColor,
    "--c-muted": theme.mutedTextColor ?? theme.textColor,
    "--f-heading": resolveFont(theme.headingFont, "Georgia, serif"),
    "--f-body": resolveFont(theme.bodyFont, "system-ui, sans-serif"),
    "--f-script": resolveFont(theme.scriptFont, "cursive"),
    "--f-deva": resolveFont(theme.devanagariFont, "serif"),
  } as CSSProperties;

  return (
    <html lang={site.lang ?? "en"} className={fontClassNames} style={style}>
      <body>{children}</body>
    </html>
  );
}
