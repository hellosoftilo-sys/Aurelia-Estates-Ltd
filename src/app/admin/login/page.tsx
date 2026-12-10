'use client';

import { Lock } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useAdminAuth } from '@/components/admin/AdminShell';
import { BrandLogo } from '@/components/shared/BrandLogo';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { getDefaultDashboard } from '@/lib/auth-utils';
import { loginAdmin } from '@/services/auth/auth.service';

export default function AdminLoginPage() {
  const router = useRouter();
  const { setSession } = useAdminAuth();
  const [email, setEmail] = useState('admin@aureliaestates.com');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const result = await loginAdmin({ email, password });
      setSession(result.user);
      router.push(getDefaultDashboard(result.user.role));
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to authenticate. Ensure backend API and PostgreSQL are running.',
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-obsidian px-4 py-12">
      <div className="w-full max-w-md space-y-6 rounded-sm border border-gold/30 bg-ivory p-8 shadow-2xl">
        <div className="flex flex-col items-center text-center">
          <BrandLogo
            variant="light"
            size="lg"
            align="center"
            companyName="Aurelia Management"
            subtitle="Authorized Personnel Only"
          />
        </div>

        {error ? (
          <div className="rounded-sm border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700">
            {error}
          </div>
        ) : null}

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Admin Email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <Input
            label="Password"
            type="password"
            placeholder="Enter password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <Button type="submit" size="lg" isLoading={loading} className="w-full">
            <Lock className="h-4 w-4" />
            Sign In to Dashboard
          </Button>
        </form>

        <div className="rounded-sm border border-stone-border bg-ivory-muted p-3 text-xs text-stone-text">
          <p className="font-semibold text-obsidian">Seeded Demo Credentials:</p>
          <p className="mt-1">Email: admin@aureliaestates.com</p>
          <p>Password: Admin@123456</p>
        </div>

        <div className="text-center">
          <Link href="/" className="text-xs uppercase tracking-wider text-stone-text hover:text-obsidian">
            ← Return to Public Site
          </Link>
        </div>
      </div>
    </div>
  );
}
