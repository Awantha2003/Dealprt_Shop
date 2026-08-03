import React from 'react';
import { SearchIcon, XIcon } from 'lucide-react';
import { cn } from '../../utils/cn';

interface SearchInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  label: string;
  className?: string;
  id?: string;
}

export function SearchInput({
  value,
  onChange,
  placeholder = 'Search…',
  label,
  className,
  id = 'search-input'
}: SearchInputProps) {
  return (
    <div className={cn('relative', className)}>
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      <input
        id={id}
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className="h-11 w-full rounded-full border border-[#E2E7E7] bg-white pl-4 pr-20 text-sm text-cyprus placeholder:text-muted transition focus:border-ocean focus:ring-2 focus:ring-ocean/20" />
      
      <div className="pointer-events-none absolute inset-y-0 right-3 flex items-center gap-1">
        {value &&
        <button
          type="button"
          aria-label="Clear search"
          onClick={() => onChange('')}
          className="pointer-events-auto rounded-full p-1 text-muted transition hover:bg-aqua hover:text-cyprus">
          
            <XIcon className="h-4 w-4" aria-hidden />
          </button>
        }
        <SearchIcon className="h-5 w-5 text-muted" aria-hidden />
      </div>
    </div>);

}