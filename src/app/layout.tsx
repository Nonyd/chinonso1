import type { Metadata } from "next";
import Script from "next/script";
import "./globals.css";
import { SessionProvider } from "@/components/providers/SessionProvider";
import { ThemeProvider } from "@/components/providers/ThemeProvider";
import { getSiteSettings } from "@/lib/content";

const noFlashThemeScript = `
  (function() {
    try {
      var theme = localStorage.getItem('chinonso-theme') || 'dark';
      document.documentElement.setAttribute('data-theme', theme);
      if (theme === 'light') {
        document.documentElement.classList.add('light-mode');
      }
    } catch(e) {}
  })();
`;

const defaultTitle = "Chinonso Daniel — Gospel Executive, Author & Founder";
const defaultDescription =
  "Okafor Chinonso Daniel — Founder of SonsHub Media, gospel music executive, artist manager, web developer, and author. Based in Abuja, Nigeria.";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings(["ogImageUrl", "siteTitle", "siteDescription"]);

  const siteTitle = settings.siteTitle || "Chinonso Daniel";
  const siteDescription = settings.siteDescription || defaultDescription;
  const ogImage = settings.ogImageUrl || "/og-image.jpg";

  return {
    metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://chinonso.me"),
    title: {
      default: settings.siteTitle ? `${siteTitle} — Gospel Executive, Author & Founder` : defaultTitle,
      template: `%s | ${siteTitle}`,
    },
    description: siteDescription,
    keywords: ["gospel music", "artist manager", "SonsHub Media", "Yadah", "Nigeria", "Abuja", "author"],
    authors: [{ name: "Okafor Chinonso Daniel" }],
    creator: "Okafor Chinonso Daniel",
    openGraph: {
      type: "website",
      locale: "en_NG",
      url: "https://chinonso.me",
      siteName: siteTitle,
      title: settings.siteTitle ? `${siteTitle} — Gospel Executive, Author & Founder` : defaultTitle,
      description: siteDescription,
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 630,
          alt: `${siteTitle} — Gospel Executive, Author & Founder`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: siteTitle,
      description: "Gospel Executive, Author & Founder",
      images: [ogImage],
    },
    robots: {
      index: true,
      follow: true,
    },
    icons: {
      icon: "/favicon.png",
      shortcut: "/favicon.png",
      apple: "/favicon.png",
    },
  };
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const settings = await getSiteSettings(["googleAnalyticsId"]);
  const gaId = settings.googleAnalyticsId || "";

  return (
    <html lang="en">
      <head>
        <link rel="icon" href="/favicon.png" type="image/png" />
      </head>
      <body>
        <script dangerouslySetInnerHTML={{ __html: noFlashThemeScript }} />
        {gaId && (
          <>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`}
              strategy="afterInteractive"
            />
            <Script id="google-analytics" strategy="afterInteractive">
              {`
                window.dataLayer = window.dataLayer || [];
                function gtag(){dataLayer.push(arguments);}
                gtag('js', new Date());
                gtag('config', '${gaId}');
              `}
            </Script>
          </>
        )}
        <ThemeProvider>
          <SessionProvider>{children}</SessionProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
