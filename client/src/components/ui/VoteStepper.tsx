import React, { useCallback } from 'react';
import { cn } from '@/lib/utils';
import { Minus, Plus } from 'lucide-react';
import { Card } from './Card';

export interface VoteStepperProps {
  label: string;
  hint?: string;
  value: number;
  min?: number;
  max?: number;
  onChange: (value: number) => void;
  disabled?: boolean;
  className?: string;
}

export const VoteStepper: React.FC<VoteStepperProps> = ({
  label,
  hint,
  value,
  min = 1,
  max = 20,
  onChange,
  disabled = false,
  className,
}) => {
  const handleDecrement = useCallback(() => {
    if (value > min) {
      onChange(value - 1);
    }
  }, [value, min, onChange]);

  const handleIncrement = useCallback(() => {
    if (value < max) {
      onChange(value + 1);
    }
  }, [value, max, onChange]);

  return (
    <Card className={cn('flex flex-col gap-2', className)}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-foreground">{label}</p>
          {hint && <p className="text-xs text-muted-foreground mt-0.5">{hint}</p>}
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleDecrement}
            disabled={disabled || value <= min}
            className="inline-flex items-center justify-center w-8 h-8 rounded-md border border-border bg-surface text-neutral-700 hover:bg-neutral-50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-1 disabled:opacity-50 disabled:cursor-not-allowed"
            aria-label={`Уменьшить ${label}`}
          >
            <Minus size={16} />
          </button>

          <span
            className="w-10 text-center text-lg font-semibold text-foreground tabular-nums"
            aria-live="polite"
            aria-label={`${label}: ${value}`}
          >
            {value}
          </span>

          <button
            type="button"
            onClick={handleIncrement}
            disabled={disabled || value >= max}
            className="inline-flex items-center justify-center w-8 h-8 rounded-md border border-border bg-surface text-neutral-700 hover:bg-neutral-50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-1 disabled:opacity-50 disabled:cursor-not-allowed"
            aria-label={`Увеличить ${label}`}
          >
            <Plus size={16} />
          </button>
        </div>
      </div>
    </Card>
  );
};
