import React from 'react';
import { cn } from '@/lib/utils';
import { Clock } from 'lucide-react';
import { useServerTimer } from '@/hooks/useServerTimer';

export interface SessionTimerProps {
  stageDeadline: string | null;
  serverOffset: number;
  className?: string;
}

export const SessionTimer: React.FC<SessionTimerProps> = ({
  stageDeadline,
  serverOffset,
  className,
}) => {
  const { formatted, isExpired } = useServerTimer(stageDeadline, serverOffset);

  return (
    <div
      className={cn(
        'inline-flex items-center gap-1 text-sm font-mono text-muted-foreground',
        isExpired && 'text-danger',
        className,
      )}
      aria-live="polite"
      aria-atomic="true"
    >
      <Clock size={16} aria-hidden="true" />
      <span>{isExpired ? 'Завершено' : formatted}</span>
    </div>
  );
};
