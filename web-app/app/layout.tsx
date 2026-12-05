import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "R ADDS — Create, Share, Go Live & Grow",
  description: "R ADDS Social, Reels & Live Stream Platform",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: "cover",
  themeColor: "#0D071D",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <head>
        <meta
          name="viewport"
          content="width=device-width, initial-scale=1, maximum-scale=1, viewport-fit=cover"
        />
      </head>
      <body className="m-0 p-0 w-full min-h-[100dvh] bg-[#0B0618] text-white overflow-x-hidden antialiased selection:bg-pink-500 selection:text-white">
        {children}
      </body>
    </html>
  );
}
