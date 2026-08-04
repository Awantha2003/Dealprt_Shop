import React from 'react';
import { ArrowLeftIcon, ArrowRightIcon } from 'lucide-react';
import { cn } from '../../utils/cn';

interface PaginationProps {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  className?: string;
}

function buildPages(page: number, totalPages: number): Array<number | 'gap'> {
  if (totalPages <= 7) return Array.from({ length: totalPages }, (_, i) => i + 1);
  const pages: Array<number | 'gap'> = [1];
  const start = Math.max(2, page - 1);
  const end = Math.min(totalPages - 1, page + 1);
  if (start > 2) pages.push('gap');
  for (let i = start; i <= end; i += 1) pages.push(i);
  if (end < totalPages - 1) pages.push('gap');
  pages.push(totalPages);
  return pages;
}

export function Pagination({ page, totalPages, onPageChange, className }: PaginationProps) {
  if (totalPages <= 1) return null;
  const pages = buildPages(page, totalPages);

  return (
    <nav
      aria-label="Pagination"
      className={cn('flex flex-wrap items-center justify-between gap-3', className)}>
      
      <button
        type="button"
        onClick={() => onPageChange(page - 1)}
        disabled={page <= 1}
        className="inline-flex items-center gap-2 rounded-lg border border-[#E2E7E7] bg-white px-3.5 py-2 text-sm font-semibold text-cyprus transition hover:bg-aqua disabled:cursor-not-allowed disabled:opacity-45">
        
        <ArrowLeftIcon className="h-4 w-4" aria-hidden />
        Previous
      </button>

      <ul className="flex items-center gap-1.5">
        {pages.map((item, index) =>
        item === 'gap' ?
        <li key={`gap-${index}`} className="px-1 text-sm text-muted" aria-hidden>
              …
            </li> :

        <li key={item}>
              <button
            type="button"
            onClick={() => onPageChange(item)}
            aria-current={item === page ? 'page' : undefined}
            aria-label={`Page ${item}`}
            className={cn(
              'h-9 min-w-9 rounded-lg px-2 text-sm font-semibold transition',
              item === page ?
              'bg-ocean text-white shadow-sm' :
              'border border-[#E2E7E7] bg-white text-cyprus hover:bg-aqua'
            )}>
            
                {item}
              </button>
            </li>

        )}
      </ul>

      <button
        type="button"
        onClick={() => onPageChange(page + 1)}
        disabled={page >= totalPages}
        className="inline-flex items-center gap-2 rounded-lg border border-[#E2E7E7] bg-white px-3.5 py-2 text-sm font-semibold text-cyprus transition hover:bg-aqua disabled:cursor-not-allowed disabled:opacity-45">
        
        Next
        <ArrowRightIcon className="h-4 w-4" aria-hidden />
      </button>
    </nav>);

}