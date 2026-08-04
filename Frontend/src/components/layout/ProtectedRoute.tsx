'use client';
import React, { useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { Loader2Icon } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

export function ProtectedRoute({ children }: {children: React.ReactNode;}) {
  const { isAuthenticated, isInitialising } = useAuth();
  const pathname = usePathname() ?? '/dashboard';
  const router = useRouter();

  useEffect(() => {
    if (!isInitialising && !isAuthenticated) {
      router.replace(`/login?from=${encodeURIComponent(pathname)}`);
    }
  }, [isAuthenticated, isInitialising, pathname, router]);

  if (isInitialising) {
    return (
      <div className="flex min-h-screen w-full items-center justify-center bg-canvas">
        <Loader2Icon className="h-6 w-6 animate-spin text-ocean" aria-label="Loading" />
      </div>);

  }

  if (!isAuthenticated) {
    return null;
  }

  return <>{children}</>;
}
