import React from 'react';
import { cn } from '../../utils/cn';

export type BadgeTone = 'success' | 'pending' | 'danger' | 'neutral' | 'brand';

const TONES: Record<BadgeTone, string> = {
  success: 'bg-[#EAF8E7] text-[#1B8B4B] ring-1 ring-inset ring-[#C1E6BA]',
  pending: 'bg-[#FEF9E0] text-[#8A7500] ring-1 ring-inset ring-[#F5E48A]',
  danger: 'bg-[#FDECEC] text-[#C42B2B] ring-1 ring-inset ring-[#F7C3C3]',
  neutral: 'bg-[#F2F4F4] text-muted ring-1 ring-inset ring-[#E2E7E7]',
  brand: 'bg-[#EEEFFE] text-brandPurple ring-1 ring-inset ring-[#D3D4FB]'
};

const DOTS: Record<BadgeTone, string> = {
  success: 'bg-success',
  pending: 'bg-pending',
  danger: 'bg-danger',
  neutral: 'bg-muted',
  brand: 'bg-brandPurple'
};

interface StatusBadgeProps {
  label: string;
  tone?: BadgeTone;
  withDot?: boolean;
  className?: string;
}

export function StatusBadge({ label, tone = 'neutral', withDot = true, className }: StatusBadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold',
        TONES[tone],
        className
      )}>
      
      {withDot && <span aria-hidden className={cn('h-1.5 w-1.5 rounded-full', DOTS[tone])} />}
      {label}
    </span>);

}

export function productStatusTone(status: string, stockStatus?: string): BadgeTone {
  if (stockStatus === 'OUT_OF_STOCK') return 'danger';
  if (status === 'PUBLISHED') return 'success';
  return 'neutral';
}

export function stockTone(stockStatus: string): BadgeTone {
  if (stockStatus === 'IN_STOCK') return 'success';
  if (stockStatus === 'LOW_STOCK') return 'pending';
  return 'danger';
}