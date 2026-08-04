import React from 'react';
import { MoreVerticalIcon, TrendingDownIcon, TrendingUpIcon } from 'lucide-react';
import { Card } from '../ui/Card';
import { salesByCountry, usersInsight } from '../../data/dashboard';
import { cn } from '../../utils/cn';

/** Seeded live-visitor insight panel (not product data). */
export function UsersInsight() {
  const max = Math.max(...usersInsight.perMinute);

  return (
    <Card className="flex h-full flex-col p-5" as="section" aria-labelledby="users-insight-heading">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p id="users-insight-heading" className="text-sm font-semibold text-brandPurple">
            Users in last 30 minutes
          </p>
          <p className="mt-2 text-[32px] font-extrabold leading-none text-cyprus">
            {usersInsight.total}
          </p>
        </div>
        <button
          type="button"
          aria-label="More visitor options"
          title="More visitor options"
          className="rounded-md p-1 text-muted transition hover:bg-aqua hover:text-cyprus">
          
          <MoreVerticalIcon className="h-4 w-4" aria-hidden />
        </button>
      </div>

      <p className="mt-4 text-xs font-medium text-muted">Users per minute</p>
      <div className="mt-2 flex h-[60px] items-end gap-1" aria-hidden>
        {usersInsight.perMinute.map((value, index) =>
        <span
          key={index}
          className="flex-1 rounded-sm bg-ocean"
          style={{ height: `${Math.max(18, value / max * 100)}%` }} />

        )}
      </div>

      <div className="mt-5 flex items-center justify-between">
        <h3 className="text-sm font-bold text-cyprus">Sales by Country</h3>
        <span className="text-sm font-bold text-cyprus">Sales</span>
      </div>

      <ul className="mt-3 flex-1 space-y-4">
        {salesByCountry.map((row) => {
          const TrendIcon = row.direction === 'down' ? TrendingDownIcon : TrendingUpIcon;
          return (
            <li key={row.country} className="flex items-center gap-3">
              <span className="text-xl leading-none" aria-hidden>
                {row.flag}
              </span>
              <div className="w-16 shrink-0">
                <p className="text-sm font-bold leading-tight text-cyprus">{row.value}</p>
                <p className="text-xs text-muted">{row.country}</p>
              </div>
              <div className="h-1.5 flex-1 rounded-full bg-[#EDF1F1]">
                <div
                  className="h-1.5 rounded-full bg-brandPurple"
                  style={{ width: `${row.progress}%` }} />
                
              </div>
              <span
                className={cn(
                  'inline-flex shrink-0 items-center gap-0.5 text-xs font-bold',
                  row.direction === 'down' ? 'text-danger' : 'text-success'
                )}>
                
                <TrendIcon className="h-3.5 w-3.5" aria-hidden />
                {row.change}
              </span>
            </li>);

        })}
      </ul>

      <button
        type="button"
        className="mt-5 w-full rounded-lg border border-[#C7C9F9] bg-white py-2.5 text-sm font-semibold text-cyprus transition hover:bg-[#EEEFFE]">
        
        View Insight
      </button>
    </Card>);

}