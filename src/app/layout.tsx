import type { Metadata, Viewport } from "next";

export const metadata: Metadata = {
  title: "Renewal discount desk · Nationwide Medical Insurance",
  description: "Corporate renewal discount tracking, rationale and approvals for Nationwide Medical Insurance actuaries.",
  icons: { icon: "/brand/mark.png", apple: "/brand/icon-192.png" },
  manifest: "/manifest.webmanifest",
};
export const viewport: Viewport = { themeColor: "#04391F", viewportFit: "cover" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700;800&family=IBM+Plex+Mono:wght@400;500&display=swap"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
