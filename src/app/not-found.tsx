import Link from 'next/link';
import { Button } from '@/components/ui/Button';

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-ivory px-4 text-center">
      <p className="text-xs font-semibold uppercase tracking-[0.24em] text-gold-dark">404</p>
      <h1 className="mt-3 font-editorial text-4xl text-obsidian">Residence Not Found</h1>
      <p className="mt-3 max-w-md text-sm text-stone-text">
        The page or project listing you requested is no longer available or has moved.
      </p>
      <div className="mt-8 flex gap-3">
        <Link href="/">
          <Button variant="primary">Return Home</Button>
        </Link>
        <Link href="/properties">
          <Button variant="outline">Browse Portfolio</Button>
        </Link>
      </div>
    </div>
  );
}
