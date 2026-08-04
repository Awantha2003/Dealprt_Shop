import React, { useEffect, useRef, useState } from 'react';
import { cn } from '../../utils/cn';

interface PopoverProps {
  /** Rendered as the trigger; receives the current open state. */
  trigger: (props: {open: boolean;toggle: () => void;}) => React.ReactNode;
  children: (props: {close: () => void;}) => React.ReactNode;
  align?: 'left' | 'right';
  className?: string;
  panelClassName?: string;
}

/** Lightweight click-outside / Escape dismissible popover used by the table toolbars. */
export function Popover({ trigger, children, align = 'right', className, panelClassName }: PopoverProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  return (
    <div ref={containerRef} className={cn('relative', className)}>
      {trigger({ open, toggle: () => setOpen((value) => !value) })}
      {open &&
      <div
        className={cn(
          'absolute top-[calc(100%+8px)] z-30 rounded-card border border-[#EDF1F1] bg-white p-4 shadow-pop',
          align === 'right' ? 'right-0' : 'left-0',
          panelClassName
        )}>
        
          {children({ close: () => setOpen(false) })}
        </div>
      }
    </div>);

}