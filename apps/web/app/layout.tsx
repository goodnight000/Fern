import type { Metadata } from 'next';
import { Inter, JetBrains_Mono } from 'next/font/google';
import './globals.css';
import { Providers } from '@/components/providers';
import { getThemeScript } from '@/lib/theme-script';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Fern',
  description: 'Psychology-powered task intelligence for meaningful productivity',
  keywords: ['task management', 'productivity', 'psychology', 'mental health'],
  authors: [{ name: 'Fern' }],
  openGraph: {
    title: 'Fern',
    description: 'Psychology-powered task intelligence for meaningful productivity',
    type: 'website',
  },
  // Viewport configuration - allows zooming for accessibility (no maximum-scale or user-scalable=no)
  viewport: {
    width: 'device-width',
    initialScale: 1,
    // Note: Do NOT set maximum-scale=1 or user-scalable=no as these prevent zooming for users with low vision
  },
};

// Theme script content - generated at build time, contains only safe hardcoded values
const themeScript = getThemeScript('fern-theme');

/**
 * Root Layout
 *
 * The root layout applies:
 * - Font variables for Inter and JetBrains Mono
 * - Theme initialization script to prevent flash of wrong theme
 * - Default data-theme="dark" attribute (will be overridden by script/provider)
 * - Providers wrapper for React Query and Theme
 */
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning data-theme="dark">
      <head>
        {/*
          Theme initialization script - runs before React hydration to prevent flash.
          This script only contains hardcoded values and reads from localStorage,
          which is fully controlled by the user. The storage key is sanitized.
        */}
        <script
          dangerouslySetInnerHTML={{ __html: themeScript }}
          suppressHydrationWarning
        />
      </head>
      <body className={`${inter.variable} ${jetbrainsMono.variable} font-sans antialiased`}>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
