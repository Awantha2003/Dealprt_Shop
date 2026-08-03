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
    <div className="relative">
      <div
        ref={scrollerRef}
        className="dp-scroll grid grid-flow-col grid-rows-2 gap-4 overflow-x-auto scroll-smooth pb-1 pr-12 auto-cols-[minmax(200px,1fr)] lg:auto-cols-[minmax(0,calc(25%-12px))]"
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
                'flex items-center gap-3 rounded-card border bg-white p-3 text-left transition',
                selected ?
                'border-ocean bg-aqua shadow-sm ring-1 ring-ocean/20' :
                'border-[#EDF1F1] shadow-card hover:border-surf hover:bg-[#FBFDFC]'
              )}>
              
              <img
                src={CATEGORY_IMAGES[category.name] ?? CATEGORY_FALLBACK_IMAGE}
                alt=""
                loading="lazy"
                className="h-[58px] w-[58px] shrink-0 rounded-lg border border-[#EDF1F1] bg-white object-cover" />
              
              <span className="min-w-0 text-sm font-bold text-cyprus">{category.name}</span>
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
        className="absolute -right-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-[#EDF1F1] bg-white text-cyprus shadow-pop transition hover:bg-aqua">
        
        <ChevronRightIcon className="h-5 w-5" aria-hidden />
      </button>
    </div>);

}