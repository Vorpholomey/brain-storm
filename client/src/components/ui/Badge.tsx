import React from 'react';
import { cn } from '@/lib/utils';

const badgeVariants: Record<string, string> = {
  discussion: 'bg-stage-discussion text-primary-foreground',
  voting: 'bg-stage-voting text-primary-foreground',
  refinement: 'bg-stage-refinement text-primary-foreground',
  final: 'bg-stage-final text-primary-foreground',
  completed: 'bg-stage-completed text-primary-foreground',
  default: 'bg-neutral-200 text-foreground',
  outline: 'border border-border text-foreground',
};

export type BadgeVariant = 'discussion' | 'voting' | 'refinement' | 'final' | 'completed' | 'default' | 'outline';

export interface BadgeProps {
  children: React.ReactNode;
  variant?: BadgeVariant;
  className?: string;
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  variant = 'discussion',
  className,
}) => {
  return (
    <span className={cn('inline-flex items-center rounded-sm px-2 py-1 text-xs font-medium', badgeVariants[variant], className)}>
      {children}
    </span>
  );
};
