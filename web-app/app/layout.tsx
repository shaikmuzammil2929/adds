import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'R ADDS — Create • Share • Go Live & Grow',
  description: 'Short-video social network, creator earnings, live streaming, Business Portal & Admin Panel.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-[#070311] text-white antialiased">{children}</body>
    </html>
  );
}
