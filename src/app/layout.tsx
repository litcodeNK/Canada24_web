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

const SITE_URL = 'https://www.canada247.ca';
const SITE_NAME = 'Canada247';
const TAGLINE = 'Newcomer Guide | Housing | Jobs | PR | First Car';
const TITLE = 'Canada247 | Newcomer Guide, Housing, Jobs, PR & First Car';
const DESCRIPTION =
  'Canada247 is your newcomer guide to Canada: news and practical help on housing, jobs, PR and immigration, and buying your first car, across every province.';
const SHARE_DESCRIPTION = 'Your newcomer guide to Canada: housing, jobs, PR and your first car.';
const OG_IMAGE = { url: '/canada247-og-v2.jpg', width: 1200, height: 630, alt: `Canada247 — ${TAGLINE}` };

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: TITLE,
    template: `%s | ${SITE_NAME}`,
  },
  description: DESCRIPTION,
  applicationName: SITE_NAME,
  keywords: [
    'Canada newcomer guide', 'new immigrants Canada', 'Canada PR', 'permanent residence Canada',
    'Canada immigration news', 'jobs in Canada', 'housing in Canada', 'renting in Canada',
    'first car Canada', 'settling in Canada', 'Canada247',
  ],
  robots: { index: true, follow: true },
  appleWebApp: { title: SITE_NAME },
  openGraph: {
    type: 'website',
    locale: 'en_CA',
    siteName: SITE_NAME,
    title: TITLE,
    description: SHARE_DESCRIPTION,
    images: [OG_IMAGE],
  },
  twitter: {
    card: 'summary_large_image',
    title: TITLE,
    description: SHARE_DESCRIPTION,
    images: [OG_IMAGE.url],
  },
  icons: { icon: '/favicon.ico' },
};

const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Organization',
      '@id': `${SITE_URL}/#organization`,
      name: SITE_NAME,
      url: SITE_URL,
      logo: `${SITE_URL}/canada247-logo.png`,
      slogan: TAGLINE,
    },
    {
      '@type': 'WebSite',
      '@id': `${SITE_URL}/#website`,
      name: SITE_NAME,
      alternateName: `Canada247 — ${TAGLINE}`,
      description: DESCRIPTION,
      url: SITE_URL,
      inLanguage: 'en-CA',
      publisher: { '@id': `${SITE_URL}/#organization` },
      potentialAction: {
        '@type': 'SearchAction',
        target: `${SITE_URL}/search?q={search_term_string}`,
        'query-input': 'required name=search_term_string',
      },
    },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning className={`dark ${inter.variable} ${sourceSerif.variable} ${bebasNeue.variable}`}>
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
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
