import type { Metadata, Viewport } from 'next';
import { Amiri, Inter, Playfair_Display } from 'next/font/google';
import type { ReactNode } from 'react';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-sans',
  display: 'swap',
});

const amiri = Amiri({
  subsets: ['arabic', 'latin'],
  weight: ['400', '700'],
  variable: '--font-arabic',
  display: 'swap',
});

const playfair = Playfair_Display({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-display',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'ILM-UL-FARAIZ — علم الفرائض',
  description:
    'Understand how Islamic inheritance works — step by step. Build a family tree, enter the estate, and see who inherits what, with every ruling explained and linked to its source.',
};

export const viewport: Viewport = {
  themeColor: '#1B2229',
  width: 'device-width',
  initialScale: 1,
};

const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem('ilf-theme');var theme=t==='light'?'light':'dark';document.documentElement.dataset.theme=theme;var m=document.querySelector('meta[name="theme-color"]');if(m&&theme==='light'){m.setAttribute('content','#F5F1E6');}}catch(e){}})();`;

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-theme="dark"
      data-scroll-behavior="smooth"
      suppressHydrationWarning
      className={`${inter.variable} ${amiri.variable} ${playfair.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
