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
      <body className="m-0 p-0 bg-[#080412] text-white antialiased overflow-x-hidden selection:bg-pink-500 selection:text-white">
        {children}
      </body>
    </html>
  );
}
