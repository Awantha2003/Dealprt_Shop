import React from 'react';
import { ShoppingCartIcon } from 'lucide-react';
import { cn } from '../../utils/cn';

interface LogoProps {
  className?: string;
  compact?: boolean;
}

export function Logo({ className, compact = false }: LogoProps) {
  if (compact) {
    return (
      <span
        className={cn(
          'flex h-9 w-9 items-center justify-center rounded-lg bg-ocean text-white',
          className
        )}
        aria-label="DEALPORT">
        
        <ShoppingCartIcon className="h-4.5 w-4.5" aria-hidden />
      </span>);

  }

  return (
    <span className={cn('flex items-baseline gap-0.5 text-xl font-extrabold tracking-tight', className)}>
      <span className="text-cyprus">DEALP</span>
      <ShoppingCartIcon className="h-4 w-4 -translate-y-0.5 text-ocean" aria-hidden />
      <span className="text-ocean">RT</span>
      <span className="sr-only">DEALPORT</span>
    </span>);

}
