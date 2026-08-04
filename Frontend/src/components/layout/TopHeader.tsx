import React, { useEffect, useRef, useState } from 'react';
import { BellIcon, LogOutIcon, SearchIcon, SunIcon } from 'lucide-react';
import { SearchInput } from '../ui/SearchInput';
import { useAuth } from '../../contexts/AuthContext';
import { cn } from '../../utils/cn';

interface TopHeaderProps {
  title: string;
}

export function TopHeader({ title }: TopHeaderProps) {
  const { user, logout } = useAuth();
  const [globalSearch, setGlobalSearch] = useState('');
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const onClick = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) setMenuOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('mousedown', onClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onClick);
      document.removeEventListener('keydown', onKey);
    };
  }, [menuOpen]);

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-[#EDF1F1] bg-white/95 px-4 backdrop-blur md:h-20 md:gap-4 md:px-6">
      <div className="min-w-0">
        <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-ocean md:hidden">Dealport</p>
        <h1 className="truncate text-lg font-extrabold text-cyprus md:text-xl">{title}</h1>
      </div>

      <div className="ml-auto flex flex-1 items-center justify-end gap-3">
        <SearchInput
          id="global-search"
          label="Search data, users, or reports"
          placeholder="Search data, users, or reports"
          value={globalSearch}
          onChange={setGlobalSearch}
          className="hidden w-full max-w-md md:block" />
        

        <button type="button" aria-label="Search" aria-expanded={mobileSearchOpen} onClick={() => setMobileSearchOpen((open) => !open)} className="rounded-full p-2 text-muted transition hover:bg-aqua hover:text-cyprus md:hidden">
          <SearchIcon className="h-5 w-5" aria-hidden />
        </button>
        <button
          type="button"
          aria-label="Notifications, 3 unread"
          title="Notifications"
          className="relative rounded-full p-2 text-muted transition hover:bg-aqua hover:text-cyprus">
          
          <BellIcon className="h-5 w-5" aria-hidden />
          <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-danger ring-2 ring-white" />
        </button>

        <button
          type="button"
          role="switch"
          aria-checked="false"
          aria-label="Toggle appearance"
          title="Appearance (light)"
          className="hidden h-8 w-14 items-center rounded-full bg-aqua px-1 transition hover:bg-surf sm:flex">
          
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white shadow-sm">
            <SunIcon className="h-3.5 w-3.5 text-ocean" aria-hidden />
          </span>
        </button>

        <div className="relative" ref={menuRef}>
          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            aria-haspopup="menu"
            aria-expanded={menuOpen}
            aria-label="Open profile menu"
            className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-full ring-2 ring-transparent transition hover:ring-surf">
            
            {user?.avatarUrl ?
            <img src={user.avatarUrl} alt="" className="h-10 w-10 object-cover" /> :

            <span className="flex h-10 w-10 items-center justify-center bg-ocean text-sm font-bold text-white">
                {user?.name?.charAt(0) ?? 'A'}
              </span>
            }
          </button>

          <div
            role="menu"
            className={cn(
              'absolute right-0 top-12 w-60 origin-top-right rounded-card border border-[#EDF1F1] bg-white p-2 shadow-pop transition',
              menuOpen ? 'visible scale-100 opacity-100' : 'invisible scale-95 opacity-0'
            )}>
            
            <div className="px-3 py-2">
              <p className="truncate text-sm font-bold text-cyprus">{user?.name}</p>
              <p className="truncate text-xs text-muted">{user?.email}</p>
            </div>
            <div className="my-1 h-px bg-[#EDF1F1]" />
            <button
              type="button"
              role="menuitem"
              onClick={logout}
              className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-cyprus transition hover:bg-[#FDECEC] hover:text-danger">
              
              <LogOutIcon className="h-4 w-4" aria-hidden />
              Log out
            </button>
          </div>
        </div>
      </div>
      {mobileSearchOpen && (
        <div className="absolute inset-x-0 top-full border-b border-[#EDF1F1] bg-white p-3 shadow-card md:hidden">
          <SearchInput id="mobile-global-search" label="Search data, users, or reports" placeholder="Search data, users, or reports" value={globalSearch} onChange={setGlobalSearch} className="w-full" />
        </div>
      )}
    </header>);

}
