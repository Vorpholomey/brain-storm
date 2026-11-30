import React, { useState, useCallback } from 'react';
import { cn } from '@/lib/utils';
import { Check, Plus, X } from 'lucide-react';
import { Button } from './Button';
import { Input } from './Input';

export interface NextStepItem {
  id: string;
  text: string;
  done: boolean;
}

export interface NextStepsChecklistProps {
  items?: NextStepItem[];
  onAdd?: (text: string) => void;
  onToggle?: (id: string) => void;
  onRemove?: (id: string) => void;
  className?: string;
}

export const NextStepsChecklist: React.FC<NextStepsChecklistProps> = ({
  items = [],
  onAdd,
  onToggle,
  onRemove,
  className,
}) => {
  const [newText, setNewText] = useState('');

  const handleAdd = useCallback(() => {
    const text = newText.trim();
    if (!text || !onAdd) return;
    onAdd(text);
    setNewText('');
  }, [newText, onAdd]);

  const handleToggle = useCallback(
    (id: string) => {
      onToggle?.(id);
    },
    [onToggle],
  );

  const handleRemove = useCallback(
    (id: string) => {
      onRemove?.(id);
    },
    [onRemove],
  );

  return (
    <div className={cn('flex flex-col gap-3', className)}>
      <h3 className="text-base font-medium text-foreground">Первые шаги</h3>

      {items.length === 0 && (
        <p className="text-sm text-muted-foreground">
          Добавьте первые шаги для реализации идеи.
        </p>
      )}

      {items.map((item) => (
        <div
          key={item.id}
          className="flex items-center gap-2 group"
        >
          <button
            type="button"
            onClick={() => handleToggle(item.id)}
            className={cn(
              'flex-shrink-0 w-5 h-5 rounded-sm border-2 flex items-center justify-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-1',
              item.done
                ? 'bg-success border-success text-primary-foreground'
                : 'border-border hover:border-primary',
            )}
            aria-label={item.done ? `Отменить "${item.text}"` : `Выполнить "${item.text}"`}
          >
            {item.done && <Check size={12} />}
          </button>

          <span
            className={cn(
              'text-sm flex-1',
              item.done ? 'line-through text-muted-foreground' : 'text-foreground',
            )}
          >
            {item.text}
          </span>

          {onRemove && (
            <button
              type="button"
              onClick={() => handleRemove(item.id)}
              className="flex-shrink-0 opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-danger transition-colors focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-1 rounded-sm"
              aria-label={`Удалить "${item.text}"`}
            >
              <X size={14} />
            </button>
          )}
        </div>
      ))}

      {onAdd && (
        <div className="flex items-center gap-2 mt-2">
          <Input
            value={newText}
            onChange={(e) => setNewText(e.target.value)}
            placeholder="Добавить шаг..."
            aria-label="Новый шаг"
            className="flex-1"
          />
          <Button
            variant="secondary"
            size="sm"
            onClick={handleAdd}
            disabled={!newText.trim()}
            aria-label="Добавить шаг"
          >
            <Plus size={16} />
          </Button>
        </div>
      )}
    </div>
  );
};
