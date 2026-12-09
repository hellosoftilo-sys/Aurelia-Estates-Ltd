import type { Metadata } from 'next';
import './globals.css';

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
    <html lang="en">
      <body className="min-h-screen bg-ivory text-obsidian antialiased">{children}</body>
    </html>
  );
}
