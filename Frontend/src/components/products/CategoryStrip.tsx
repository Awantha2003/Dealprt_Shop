import React, { useRef } from 'react';
import { ChevronLeftIcon, ChevronRightIcon } from 'lucide-react';
import { Skeleton } from '../ui/States';
import { CATEGORY_FALLBACK_IMAGE, CATEGORY_IMAGES } from '../../data/categoryImages';
import { cn } from '../../utils/cn';
import type { Category } from '../../types';

interface CategoryStripProps {
  categories: Category[];
  isLoading: boolean;
  selectedId: string;
  onSelect: (categoryId: string) => void;
}

/** Seeded categories from GET /categories, rendered as the Figma "Discover" strip. */
export function CategoryStrip({ categories, isLoading, selectedId, onSelect }: CategoryStripProps) {
  const scrollerRef = useRef<HTMLDivElement>(null);

  const scrollBy = (direction: 1 | -1) => {
    scrollerRef.current?.scrollBy({ left: direction * 460, behavior: 'smooth' });
  };

  if (isLoading) {
    return (
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4" aria-hidden>
        {Array.from({ length: 8 }).map((_, index) =>
        <Skeleton key={index} className="h-[84px] rounded-card" />
        )}
      </div>);

  }

  return (
    <div className="relative min-w-0 max-w-full overflow-hidden md:overflow-visible">
      <div
        ref={scrollerRef}
        className="dp-scroll grid min-w-0 grid-cols-2 gap-3 overflow-visible pb-1 md:grid-flow-col md:grid-cols-none md:grid-rows-2 md:gap-4 md:overflow-x-auto md:scroll-smooth md:pr-12 md:auto-cols-[minmax(200px,1fr)] lg:auto-cols-[minmax(0,calc(25%-12px))]"
        role="group"
        aria-label="Filter by category">
        
        {categories.map((category) => {
          const selected = selectedId === category.id;
          return (
            <button
              key={category.id}
              type="button"
              aria-pressed={selected}
              onClick={() => onSelect(selected ? '' : category.id)}
              className={cn(
                'flex min-w-0 items-center gap-2 rounded-card border bg-white p-2 text-left transition sm:gap-3 sm:p-3',
                selected ?
                'border-ocean bg-aqua shadow-sm ring-1 ring-ocean/20' :
                'border-[#EDF1F1] shadow-card hover:border-surf hover:bg-[#FBFDFC]'
              )}>
              
              <img
                src={CATEGORY_IMAGES[category.name] ?? CATEGORY_FALLBACK_IMAGE}
                alt=""
                loading="lazy"
                className="h-12 w-12 shrink-0 rounded-lg border border-[#EDF1F1] bg-white object-cover sm:h-[58px] sm:w-[58px]" />
              
              <span className="min-w-0 break-words text-xs font-bold leading-tight text-cyprus sm:text-sm">{category.name}</span>
            </button>);

        })}
      </div>

      <button
        type="button"
        onClick={() => scrollBy(-1)}
        aria-label="Scroll categories left"
        className="absolute -left-3 top-1/2 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-[#EDF1F1] bg-white text-cyprus shadow-pop transition hover:bg-aqua xl:flex">
        
        <ChevronLeftIcon className="h-5 w-5" aria-hidden />
      </button>
      <button
        type="button"
        onClick={() => scrollBy(1)}
        aria-label="Scroll categories right"
        className="absolute -right-3 top-1/2 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-[#EDF1F1] bg-white text-cyprus shadow-pop transition hover:bg-aqua md:flex">
        
        <ChevronRightIcon className="h-5 w-5" aria-hidden />
      </button>
    </div>);

}
