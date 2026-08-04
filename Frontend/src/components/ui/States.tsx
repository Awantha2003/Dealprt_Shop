import React from 'react';
import { AlertCircleIcon, PackageOpenIcon, RefreshCwIcon, SearchXIcon } from 'lucide-react';
import { cn } from '../../utils/cn';

interface EmptyStateProps {
  title: string;
  description?: string;
  icon?: 'package' | 'search';
  action?: React.ReactNode;
  className?: string;
}

export function EmptyState({ title, description, icon = 'package', action, className }: EmptyStateProps) {
  const Icon = icon === 'search' ? SearchXIcon : PackageOpenIcon;
  return (
    <div className={cn('flex flex-col items-center justify-center px-6 py-14 text-center', className)}>
      <span className="flex h-14 w-14 items-center justify-center rounded-full bg-aqua">
        <Icon className="h-6 w-6 text-ocean" aria-hidden />
      </span>
      <h3 className="mt-4 text-base font-bold text-cyprus">{title}</h3>
      {description && <p className="mt-1.5 max-w-sm text-sm text-muted">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>);

}

interface ErrorStateProps {
  title?: string;
  message: string;
  onRetry?: () => void;
  className?: string;
}

export function ErrorState({ title = 'Something went wrong', message, onRetry, className }: ErrorStateProps) {
  return (
    <div
      role="alert"
      className={cn('flex flex-col items-center justify-center px-6 py-14 text-center', className)}>
      
      <span className="flex h-14 w-14 items-center justify-center rounded-full bg-[#FDECEC]">
        <AlertCircleIcon className="h-6 w-6 text-danger" aria-hidden />
      </span>
      <h3 className="mt-4 text-base font-bold text-cyprus">{title}</h3>
      <p className="mt-1.5 max-w-sm text-sm text-muted">{message}</p>
      {onRetry &&
      <button
        type="button"
        onClick={onRetry}
        className="mt-5 inline-flex items-center gap-2 rounded-lg bg-ocean px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#43946A]">
        
          <RefreshCwIcon className="h-4 w-4" aria-hidden />
          Try again
        </button>
      }
    </div>);

}

export function Skeleton({ className }: {className?: string;}) {
  return <div className={cn('animate-pulse rounded-md bg-[#EDF1F1]', className)} />;
}

export function TableSkeleton({ rows = 6, columns = 6 }: {rows?: number;columns?: number;}) {
  return (
    <div className="divide-y divide-[#EDF1F1]" aria-hidden>
      {Array.from({ length: rows }).map((_, rowIndex) =>
      <div key={rowIndex} className="flex items-center gap-4 px-5 py-4">
          {Array.from({ length: columns }).map((__, colIndex) =>
        <Skeleton
          key={colIndex}
          className={cn('h-4 flex-1', colIndex === 0 && 'h-10 w-10 max-w-10 flex-none rounded-lg')} />

        )}
        </div>
      )}
    </div>);

}

export function ListSkeleton({ rows = 5 }: {rows?: number;}) {
  return (
    <ul className="space-y-3" aria-hidden>
      {Array.from({ length: rows }).map((_, index) =>
      <li key={index} className="flex items-center gap-3">
          <Skeleton className="h-11 w-11 rounded-lg" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-3.5 w-2/5" />
            <Skeleton className="h-3 w-1/4" />
          </div>
          <Skeleton className="h-3.5 w-16" />
        </li>
      )}
    </ul>);

}