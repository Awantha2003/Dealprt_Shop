import React from 'react';
import { MoreVerticalIcon, TrendingDownIcon, TrendingUpIcon } from 'lucide-react';
import { Card } from './Card';
import { cn } from '../../utils/cn';

export function DetailsButton({ label = 'Details', onClick }: {label?: string;onClick?: () => void;}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="rounded-lg border border-[#C7C9F9] bg-white px-3.5 py-1.5 text-xs font-semibold text-cyprus transition hover:bg-[#EEEFFE] sm:px-5 sm:py-2 sm:text-sm">
      
      {label}
    </button>);

}

interface StatCardProps {
  title: string;
  period: string;
  value?: string;
  valueLabel?: string;
  change?: {value: string;direction: 'up' | 'down';};
  previous?: {label: string;value: string;};
  split?: {
    pending: {label: string;value: string;sub: string;};
    cancelled: {label: string;value: string;change: string;};
  };
  className?: string;
}

export function StatCard({
  title,
  period,
  value,
  valueLabel,
  change,
  previous,
  split,
  className
}: StatCardProps) {
  const TrendIcon = change?.direction === 'down' ? TrendingDownIcon : TrendingUpIcon;

  return (
    <Card className={cn('flex min-w-0 flex-col p-4 sm:p-5', className)} as="article">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h3 className="text-sm font-bold text-cyprus sm:text-base">{title}</h3>
          <p className="mt-0.5 text-[11px] font-medium text-muted sm:mt-1 sm:text-xs">{period}</p>
        </div>
        <button
          type="button"
          aria-label={`More options for ${title}`}
          title={`More options for ${title}`}
          className="rounded-md p-1 text-muted transition hover:bg-aqua hover:text-cyprus">
          
          <MoreVerticalIcon className="h-4 w-4" aria-hidden />
        </button>
      </div>

      {split ?
      <div className="mt-3 grid grid-cols-2 gap-3 sm:mt-4 sm:gap-4">
          <div>
            <p className="text-sm font-semibold text-cyprus">{split.pending.label}</p>
            <p className="mt-1.5 flex items-baseline gap-2">
              <span className="text-2xl font-extrabold leading-none text-cyprus">
                {split.pending.value}
              </span>
              <span className="text-xs font-medium text-muted">{split.pending.sub}</span>
            </p>
          </div>
          <div className="border-l border-[#EDF1F1] pl-4">
            <p className="text-sm font-semibold text-cyprus">{split.cancelled.label}</p>
            <p className="mt-1.5 flex items-baseline gap-2">
              <span className="text-2xl font-extrabold leading-none text-danger">
                {split.cancelled.value}
              </span>
              <span className="inline-flex items-center gap-0.5 text-xs font-bold text-danger">
                <TrendingDownIcon className="h-3.5 w-3.5" aria-hidden />
                {split.cancelled.change}
              </span>
            </p>
          </div>
        </div> :

      <>
          <div className="mt-2.5 flex flex-wrap items-baseline gap-2 sm:mt-3">
            <p className="text-[28px] font-extrabold leading-none text-cyprus sm:text-[32px]">{value}</p>
            {valueLabel && <span className="text-sm font-medium text-muted">{valueLabel}</span>}
            {change &&
          <span
            className={cn(
              'inline-flex items-center gap-0.5 text-xs font-bold',
              change.direction === 'down' ? 'text-danger' : 'text-success'
            )}>
            
                <TrendIcon className="h-3.5 w-3.5" aria-hidden />
                {change.value}
              </span>
          }
          </div>
          {previous &&
        <p className="mt-2 text-[11px] font-medium text-muted sm:mt-2.5 sm:text-xs">
              {previous.label} <span className="font-bold text-brandPurple">{previous.value}</span>
            </p>
        }
        </>
      }

      <div className="mt-3 flex justify-end sm:mt-5">
        <DetailsButton />
      </div>
    </Card>);

}
