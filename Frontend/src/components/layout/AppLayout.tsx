'use client';
import React, { useState } from 'react';
import { usePathname } from 'next/navigation';
import { AppSidebar } from './AppSidebar';
import { TopHeader } from './TopHeader';
import { MobileBottomNav } from './MobileBottomNav';
import { cn } from '../../utils/cn';

const TITLES: Array<{match: RegExp;title: string;}> = [
{ match: /^\/dashboard/, title: 'Dashboard' },
{ match: /^\/products\/new/, title: 'Add Product' },
{ match: /^\/products\/[^/]+\/edit/, title: 'Edit Product' },
{ match: /^\/products/, title: 'Product List' }];


export function AppLayout({ children }: { children: React.ReactNode }) {
  const [collapsed, setCollapsed] = useState(false);
  const pathname = usePathname() ?? '/dashboard';
  const title = TITLES.find((entry) => entry.match.test(pathname))?.title ?? 'Dashboard';

  return (
    <div className="min-h-screen w-full min-w-0 overflow-x-clip bg-canvas">
      <AppSidebar collapsed={collapsed} onToggle={() => setCollapsed((value) => !value)} />
      <div className={cn('min-w-0 transition-[padding] duration-200 md:min-h-screen', collapsed ? 'md:pl-[76px]' : 'md:pl-[240px]')}>
        <TopHeader title={title} />
        <main className="mx-auto w-full min-w-0 max-w-[1200px] overflow-x-clip px-4 pb-28 pt-4 sm:px-5 md:px-6 md:py-6">
          {children}
        </main>
        <MobileBottomNav />
      </div>
    </div>);

}
