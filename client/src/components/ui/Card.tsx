import React from 'react';
import { cn } from '@/lib/utils';

const accentBorderMap: Record<string, string> = {
  discussion: 'border-stage-discussion',
  voting: 'border-stage-voting',
  refinement: 'border-stage-refinement',
  final: 'border-stage-final',
  completed: 'border-stage-completed',
};

export type CardAccentColor = 'discussion' | 'voting' | 'refinement' | 'final' | 'completed';

export interface CardProps {
  children: React.ReactNode;
  title?: string;
  accentColor?: CardAccentColor;
  className?: string;
  id?: string;
}

export const Card: React.FC<CardProps> = ({
  children,
  title,
  accentColor,
  className = '',
  id,
}) => {
  const accentClass = accentColor
    ? `${accentBorderMap[accentColor]} border-2`
    : '';

  return (
    <div id={id} className={cn('rounded-md border border-border bg-surface shadow-card transition-colors', accentClass, className)}>
      {title && (
        <div className="px-4 py-3 border-b border-border">
          <h3 className="text-base font-medium text-foreground">{title}</h3>
        </div>
      )}
      <div className="px-4 py-3">{children}</div>
    </div>
  );
};
