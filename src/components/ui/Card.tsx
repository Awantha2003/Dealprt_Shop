import React from 'react';
import { cn } from '../../utils/cn';

interface CardProps extends React.HTMLAttributes<HTMLElement> {
  children: React.ReactNode;
  className?: string;
  as?: 'div' | 'section' | 'article';
}

export function Card({ children, className, as: Tag = 'section', ...rest }: CardProps) {
  return (
    <Tag className={cn('rounded-card border border-[#EDF1F1] bg-white shadow-card', className)} {...rest}>
      {children}
    </Tag>);

}

interface CardHeaderProps {
  title: string;
  titleId?: string;
  description?: string;
  actions?: React.ReactNode;
  className?: string;
  as?: 'h2' | 'h3';
}

export function CardHeader({
  title,
  titleId,
  description,
  actions,
  className,
  as: Heading = 'h2'
}: CardHeaderProps) {
  return (
    <div className={cn('flex flex-wrap items-start justify-between gap-3 px-5 pt-5', className)}>
      <div className="min-w-0">
        <Heading id={titleId} className="text-base font-bold text-cyprus">
          {title}
        </Heading>
        {description && <p className="mt-1 text-sm text-muted">{description}</p>}
      </div>
      {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
    </div>);

}