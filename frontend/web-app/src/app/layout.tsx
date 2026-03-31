import type { Metadata } from 'next';
import { Inter } from 'next/font/google';

import { Providers } from './providers';

import '@/styles/globals.css';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'SecureCode Academy - Learn Secure Coding',
  description:
    'Gamified security awareness training platform for software engineers. Master secure coding through hands-on challenges.',
  keywords: ['security', 'training', 'coding', 'OWASP', 'developers', 'cybersecurity'],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={inter.className}>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
