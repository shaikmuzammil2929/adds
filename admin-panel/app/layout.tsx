import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'TicketFree Admin Panel',
  description: 'Platform Operations, Moderation, Finance & Governance',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-tfBg text-white antialiased">{children}</body>
    </html>
  );
}
