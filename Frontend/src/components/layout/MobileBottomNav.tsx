import React from 'react';
import { LayoutDashboardIcon, PackageIcon, PlusIcon } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '../../utils/cn';

const home = { to: '/dashboard', label: 'Home', icon: LayoutDashboardIcon };
const products = { to: '/products', label: 'Products', icon: PackageIcon };

export function MobileBottomNav() {
  const pathname = usePathname() ?? '/dashboard';
  return (
    <nav aria-label="Mobile navigation" className="fixed inset-x-3 bottom-3 z-40 rounded-2xl border border-white/70 bg-white/95 px-3 pb-[max(.5rem,env(safe-area-inset-bottom))] pt-2 shadow-pop backdrop-blur md:hidden">
      <div className="grid grid-cols-3 items-end">
        <Link href={home.to} className={cn('flex min-h-12 flex-col items-center justify-center gap-1 rounded-xl text-[10px] font-bold transition', pathname.startsWith(home.to) ? 'bg-aqua text-ocean' : 'text-muted')}>
          <home.icon className="h-5 w-5" aria-hidden />{home.label}
        </Link>
        <Link href="/products/new" aria-label="Add product" className="mx-auto -mt-7 flex h-14 w-14 items-center justify-center rounded-2xl bg-ocean text-white shadow-[0_8px_22px_rgba(78,166,116,.35)] transition active:scale-95">
          <PlusIcon className="h-7 w-7" aria-hidden />
        </Link>
        <Link href={products.to} className={cn('flex min-h-12 flex-col items-center justify-center gap-1 rounded-xl text-[10px] font-bold transition', pathname === products.to ? 'bg-aqua text-ocean' : 'text-muted')}>
          <products.icon className="h-5 w-5" aria-hidden />{products.label}
        </Link>
      </div>
    </nav>
  );
}
