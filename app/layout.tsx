import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Runner Tracker - Track Your Progress',
  description: 'Production-ready running metrics and tracker application built with Next.js 15 and Supabase.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen flex flex-col antialiased">
        <main className="flex-1 flex flex-col">
          {children}
        </main>
      </body>
    </html>
  );
}