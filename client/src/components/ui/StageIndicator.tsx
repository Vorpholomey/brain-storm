import React from 'react';
import { cn } from '@/lib/utils';
import type { SessionStage } from '@/types';

const STAGES = [
  { key: 'DISCUSSION' as SessionStage, label: 'Обсуждение' },
  { key: 'VOTING_ROUND_1' as SessionStage, label: 'Голосование' },
  { key: 'REFINEMENT' as SessionStage, label: 'Доработка' },
  { key: 'FINAL_VOTE' as SessionStage, label: 'Финал' },
  { key: 'COMPLETED' as SessionStage, label: 'Завершено' },
];

const STAGE_COLOR_MAP: Record<string, string> = {
  DISCUSSION: 'bg-stage-discussion',
  VOTING_ROUND_1: 'bg-stage-voting',
  REFINEMENT: 'bg-stage-refinement',
  FINAL_VOTE: 'bg-stage-final',
  COMPLETED: 'bg-stage-completed',
};

const STAGE_RING_MAP: Record<string, string> = {
  DISCUSSION: 'ring-stage-discussion',
  VOTING_ROUND_1: 'ring-stage-voting',
  REFINEMENT: 'ring-stage-refinement',
  FINAL_VOTE: 'ring-stage-final',
  COMPLETED: 'ring-stage-completed',
};

export interface StageIndicatorProps {
  currentStage: SessionStage;
  className?: string;
}

export const StageIndicator: React.FC<StageIndicatorProps> = ({ currentStage, className }) => {
  const currentIndex = STAGES.findIndex((s) => s.key === currentStage);

  return (
    <nav
      aria-label="Прогресс этапа"
      className={cn('flex items-center gap-0', className)}
    >
      {STAGES.map((stage, i) => {
        const isPast = i < currentIndex;
        const isCurrent = i === currentIndex;
        const colorClass = STAGE_COLOR_MAP[stage.key];
        const ringClass = STAGE_RING_MAP[stage.key];

        return (
          <React.Fragment key={stage.key}>
            {i > 0 && (
              <span
                className={cn(
                  'w-4 h-0.5',
                  isPast || isCurrent ? colorClass : 'bg-neutral-300',
                )}
                aria-hidden="true"
              />
            )}
            <span
              className={cn(
                'inline-flex items-center justify-center w-4 h-4 rounded-sm',
                isCurrent
                  ? `${colorClass} ring-2 ring-offset-1 ${ringClass}`
                  : isPast
                    ? colorClass
                    : 'bg-neutral-300',
              )}
              title={stage.label}
              aria-current={isCurrent ? 'step' : undefined}
              aria-label={`${stage.label}${isCurrent ? ' (текущий)' : ''}`}
            />
          </React.Fragment>
        );
      })}
    </nav>
  );
};
