import type { Metadata, Viewport } from "next";
import "./globals.css";
import PwaRegistrar from "../components/PwaRegistrar";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export const metadata: Metadata = {
  title: "247Shop — Complete Products & Services Logistics",
  description: "B2B local supply chain, product catalogs, service listings, and boutique retail operations.",
  manifest: "/manifest.json",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className="h-full antialiased"
      suppressHydrationWarning
    >
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=5" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=EB+Garamond:wght@400;500;600;700&family=Inter:wght@300;400;500;600&display=swap"
        />
        <link rel="stylesheet" href="https://cdn.lineicons.com/4.0/lineicons.css" />
      </head>
      <body className="min-h-full flex flex-col bg-ivory text-forest font-sans overflow-x-hidden" suppressHydrationWarning>
        <PwaRegistrar />
        {children}
      </body>
    </html>
  );
}
