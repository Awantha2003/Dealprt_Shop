import React, { useState } from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis } from
'recharts';
import { MoreVerticalIcon } from 'lucide-react';
import { Card } from '../ui/Card';
import { weeklyChart, weeklyStats } from '../../data/dashboard';
import { formatCompact } from '../../utils/format';
import { cn } from '../../utils/cn';

type Range = 'thisWeek' | 'lastWeek';

export function WeeklyReport() {
  const [range, setRange] = useState<Range>('thisWeek');
  const [activeStat, setActiveStat] = useState(0);

  return (
    <Card className="flex h-full min-w-0 flex-col overflow-hidden p-4 sm:p-5" as="section" aria-labelledby="weekly-report-heading">
      <div className="flex items-start justify-between gap-2">
        <h2 id="weekly-report-heading" className="text-base font-bold text-cyprus">
          Report for this week
        </h2>
        <div className="flex items-center gap-2">
          <div className="flex rounded-lg bg-aqua p-1" role="group" aria-label="Report range">
            {(
            [
            { key: 'thisWeek', label: 'This week' },
            { key: 'lastWeek', label: 'Last week' }] as
            const).
            map((option) =>
            <button
              key={option.key}
              type="button"
              onClick={() => setRange(option.key)}
              aria-pressed={range === option.key}
              className={cn(
                'whitespace-nowrap rounded-md px-2.5 py-2 text-[11px] font-semibold transition sm:px-3.5 sm:text-xs',
                range === option.key ? 'bg-surf text-cyprus' : 'text-muted hover:text-cyprus'
              )}>
              
                {option.label}
              </button>
            )}
          </div>
          <button
            type="button"
            aria-label="More report options"
            title="More report options"
            className="rounded-md p-1 text-muted transition hover:bg-aqua hover:text-cyprus">
            
            <MoreVerticalIcon className="h-4 w-4" aria-hidden />
          </button>
        </div>
      </div>

      <div className="mt-4 grid min-w-0 grid-cols-2 gap-x-4 sm:mt-5 sm:grid-cols-3 lg:grid-cols-5">
        {weeklyStats.map((stat, index) =>
        <button
          key={stat.label}
          type="button"
          onClick={() => setActiveStat(index)}
          aria-pressed={activeStat === index}
          className={cn(
            'border-b-2 pb-2.5 pr-2 text-left transition sm:pb-3 sm:pr-4',
            index === weeklyStats.length - 1 && 'col-span-2 grid grid-cols-[1fr_auto] items-end sm:col-span-1 sm:block',
            activeStat === index ? 'border-ocean' : 'border-[#EDF1F1] hover:border-surf'
          )}>
          
            <span
            className={cn(
              'block text-[22px] font-extrabold leading-none sm:text-2xl',
              stat.tone === 'danger' ? 'text-danger' : 'text-cyprus'
            )}>
            
              {stat.value}
            </span>
            <span className="mt-1.5 block text-[11px] font-medium text-muted sm:text-xs">{stat.label}</span>
          </button>
        )}
      </div>

      <div className="mt-5 h-[180px] w-full flex-1 sm:mt-6 sm:h-[280px]">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={weeklyChart} margin={{ top: 8, right: 8, bottom: 0, left: -12 }}>
            <defs>
              <linearGradient id="weeklyFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#C1E6BA" stopOpacity={0.7} />
                <stop offset="100%" stopColor="#EAF8E7" stopOpacity={0.15} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke="#EDF1F1" vertical={false} />
            <XAxis
              dataKey="day"
              tickLine={false}
              axisLine={false}
              tick={{ fill: '#7C7C7C', fontSize: 12 }}
              dy={8} />
            
            <YAxis
              tickLine={false}
              axisLine={false}
              tick={{ fill: '#7C7C7C', fontSize: 12 }}
              tickFormatter={(value: number) => formatCompact(value)} />
            
            <Tooltip
              cursor={{ stroke: '#4EA674', strokeDasharray: '4 4' }}
              contentStyle={{
                borderRadius: 10,
                border: 'none',
                background: '#C1E6BA',
                boxShadow: '0 8px 24px rgba(2,51,55,0.10)',
                fontSize: 12,
                fontFamily: 'Plus Jakarta Sans, sans-serif'
              }}
              labelStyle={{ color: '#023337', fontWeight: 700 }}
              itemStyle={{ color: '#023337', fontWeight: 700 }}
              formatter={(value: number) => [formatCompact(value), 'Users']} />
            
            <Area
              type="monotone"
              dataKey={range}
              stroke="#4EA674"
              strokeWidth={2.5}
              fill="url(#weeklyFill)"
              activeDot={{ r: 5, fill: '#fff', stroke: '#4EA674', strokeWidth: 2.5 }} />
            
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </Card>);

}
