import type { Metadata } from 'next';
import localFont from 'next/font/local';
import './globals.css';
import { Providers } from './providers';

// Fonts are bundled in ./fonts (latin subsets of the Google Fonts files,
// SIL Open Font License) so builds never depend on reaching Google Fonts.
const bebasNeue = localFont({
  src: './fonts/bebas-neue-latin-400.woff2',
  variable: '--font-bebas',
  weight: '400',
  display: 'swap',
});

const inter = localFont({
  src: './fonts/inter-latin-var.woff2',
  variable: '--font-inter',
  weight: '400 900',
  display: 'swap',
});

const sourceSerif = localFont({
  src: [
    { path: './fonts/source-serif-4-latin-var.woff2', weight: '400 900', style: 'normal' },
    { path: './fonts/source-serif-4-latin-var-italic.woff2', weight: '400 900', style: 'italic' },
  ],
  variable: '--font-serif',
  display: 'swap',
  adjustFontFallback: 'Times New Roman',
});

export const metadata: Metadata = {
  metadataBase: new URL('https://canada247.news'),
  title: {
    default: 'Canada News — Breaking News, Politics, World & More',
    template: '%s | Canada News',
  },
  description: 'Breaking news, local coverage, and real-time updates from across Canada — politics, world, business, health, sports, technology, and entertainment.',
  openGraph: {
    type: 'website',
    locale: 'en_CA',
    siteName: 'Canada News',
    title: 'Canada News — Breaking News, Politics, World & More',
    description: 'Breaking news and real-time updates from across Canada.',
    images: [{ url: '/canada247-og.jpg', width: 1280, height: 1280 }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Canada News — Breaking News, Politics, World & More',
    description: 'Breaking news and real-time updates from across Canada.',
  },
  icons: { icon: '/favicon.ico' },
};

const websiteJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: 'Canada News',
  url: 'https://canada247.news',
  potentialAction: {
    '@type': 'SearchAction',
    target: 'https://canada247.news/search?q={search_term_string}',
    'query-input': 'required name=search_term_string',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning className={`dark ${inter.variable} ${sourceSerif.variable} ${bebasNeue.variable}`}>
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd) }}
        />
      </head>
      <body className="bg-white dark:bg-[#0D0D0D] text-[#1A1A1A] dark:text-[#F5F5F5] min-h-screen font-sans">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 z-[9999] bg-canadaRed text-white px-4 py-2 text-sm font-bold"
        >
          Skip to main content
        </a>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
