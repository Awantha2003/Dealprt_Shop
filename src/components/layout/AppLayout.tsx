import React, { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { AppSidebar } from './AppSidebar';
import { TopHeader } from './TopHeader';
import { cn } from '../../utils/cn';

const TITLES: Array<{match: RegExp;title: string;}> = [
{ match: /^\/dashboard/, title: 'Dashboard' },
{ match: /^\/products\/new/, title: 'Add Product' },
{ match: /^\/products\/[^/]+\/edit/, title: 'Edit Product' },
{ match: /^\/products/, title: 'Product List' }];


export function AppLayout() {
  const [collapsed, setCollapsed] = useState(false);
  const { pathname } = useLocation();
  const title = TITLES.find((entry) => entry.match.test(pathname))?.title ?? 'Dashboard';

  return (
    <div className="min-h-screen w-full bg-canvas">
      <AppSidebar collapsed={collapsed} onToggle={() => setCollapsed((value) => !value)} />
      <div className={cn('transition-[padding] duration-200', collapsed ? 'pl-[76px]' : 'pl-[240px]')}>
        <TopHeader title={title} />
        <main className="mx-auto w-full max-w-[1200px] px-6 py-6">
          <Outlet />
        </main>
      </div>
    </div>);

}