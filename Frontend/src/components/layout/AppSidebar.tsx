import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  ExternalLinkIcon,
  LayoutDashboardIcon,
  PlusCircleIcon,
  PanelLeftCloseIcon,
  PanelLeftOpenIcon,
  PackageIcon,
  LogOutIcon,
  StoreIcon } from
'lucide-react';
import { Logo } from '../ui/Logo';
import { useAuth } from '../../contexts/AuthContext';
import { cn } from '../../utils/cn';

interface NavItem {
  to: string;
  label: string;
  icon: React.ComponentType<{className?: string;}>;
}

const NAV_GROUPS: Array<{heading: string;items: NavItem[];}> = [
{
  heading: 'Main menu',
  items: [{ to: '/dashboard', label: 'Dashboard', icon: LayoutDashboardIcon }]
},
{
  heading: 'Product',
  items: [
  { to: '/products/new', label: 'Add Products', icon: PlusCircleIcon },
  { to: '/products', label: 'Product List', icon: PackageIcon }]

}];


interface AppSidebarProps {
  collapsed: boolean;
  onToggle: () => void;
}

export function AppSidebar({ collapsed, onToggle }: AppSidebarProps) {
  const { user, logout } = useAuth();
  const pathname = usePathname() ?? '/dashboard';

  return (
    <aside
      className={cn(
        'fixed inset-y-0 left-0 z-30 hidden flex-col border-r border-[#EDF1F1] bg-white transition-[width] duration-200 md:flex',
        collapsed ? 'w-[76px]' : 'w-[240px]'
      )}
      aria-label="Main navigation">
      
      <div
        className={cn(
          'flex h-20 shrink-0 items-center px-4',
          collapsed ? 'justify-center' : 'justify-between'
        )}>
        
        {collapsed ? <Logo compact /> : <Logo />}
        <button
          type="button"
          onClick={onToggle}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          className={cn(
            'rounded-md p-1.5 text-muted transition hover:bg-aqua hover:text-cyprus',
            collapsed && 'absolute right-2 top-2'
          )}>
          
          {collapsed ?
          <PanelLeftOpenIcon className="h-4.5 w-4.5" aria-hidden /> :

          <PanelLeftCloseIcon className="h-4.5 w-4.5" aria-hidden />
          }
        </button>
      </div>

      <nav className="dp-scroll flex-1 overflow-y-auto px-3 pb-4">
        {NAV_GROUPS.map((group) =>
        <div key={group.heading} className="mb-5">
            {!collapsed &&
          <p className="px-2 pb-2 text-xs font-semibold uppercase tracking-wide text-muted">
                {group.heading}
              </p>
          }
            <ul className="space-y-1">
              {group.items.map((item) =>
            <li key={item.to}>
                  <Link
                href={item.to}
                title={collapsed ? item.label : undefined}
                className={
                cn(
                  'group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold transition',
                  collapsed && 'justify-center px-0',
                  (item.to === '/products' ? pathname === item.to : pathname.startsWith(item.to)) ?
                  'bg-ocean text-white shadow-sm' :
                  'text-muted hover:bg-aqua hover:text-cyprus'
                )}>
                
                    <>
                        <item.icon
                    className={cn('h-5 w-5 shrink-0', (item.to === '/products' ? pathname === item.to : pathname.startsWith(item.to)) ? 'text-white' : 'text-muted')} />
                  
                        {!collapsed && <span className="truncate">{item.label}</span>}
                      </>
                  </Link>
                </li>
            )}
            </ul>
          </div>
        )}
      </nav>

      <div className="border-t border-[#EDF1F1] p-3">
        <Link
          href="/"
          title="Your Shop"
          className={cn(
            'mb-3 flex items-center gap-3 rounded-lg border border-[#EDF1F1] px-3 py-2.5 text-sm font-semibold text-cyprus transition hover:bg-aqua',
            collapsed && 'justify-center px-0'
          )}>
          
          <StoreIcon className="h-5 w-5 shrink-0 text-ocean" aria-hidden />
          {!collapsed &&
          <>
              <span className="flex-1 truncate">Your Shop</span>
              <ExternalLinkIcon className="h-4 w-4 shrink-0 text-muted" aria-hidden />
            </>
          }
        </Link>

        <div className={cn('flex items-center gap-3', collapsed && 'justify-center')}>
          {user?.avatarUrl &&
          <img
            src={user.avatarUrl}
            alt=""
            className="h-9 w-9 shrink-0 rounded-full object-cover"
            loading="lazy" />

          }
          {!collapsed &&
          <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-bold text-cyprus">{user?.name}</p>
              <p className="truncate text-xs text-muted">{user?.email}</p>
            </div>
          }
          <button
            type="button"
            onClick={logout}
            aria-label="Log out"
            title="Log out"
            className={cn(
              'rounded-md p-1.5 text-muted transition hover:bg-[#FDECEC] hover:text-danger',
              collapsed && 'hidden'
            )}>
            
            <LogOutIcon className="h-4.5 w-4.5" aria-hidden />
          </button>
        </div>
      </div>
    </aside>);

}
