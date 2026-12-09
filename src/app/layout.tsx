import type { Metadata } from 'next';
import { Inter, Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-inter',
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  display: 'swap',
  variable: '--font-jakarta',
});

export const metadata: Metadata = {
  title: {
    default: 'Aurelia Estates Ltd. | Luxury Real Estate in Dhaka',
    template: '%s | Aurelia Estates Ltd.',
  },
  description:
    'Timeless residential and flagship commercial architecture across Gulshan, Banani, Baridhara, and Dhanmondi by Aurelia Estates Ltd.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${jakarta.variable}`}>
      <body className="min-h-screen bg-ivory text-obsidian antialiased">{children}</body>
    </html>
  );
}
