/**
 * ComponentGallery — Dev-страница галереи UI Kit
 * Доступна только в dev-режиме (import.meta.env.DEV)
 * 
 * Использовать: добавить роут /dev/ui-kit в router или открыть через vite dev
 */

import React, { useState, useCallback } from 'react';
import {
  Button,
  Badge,
  Input,
  Card,
  Avatar,
  AvatarGroup,
  Skeleton,
  StageIndicator,
  SessionTimer,
  NextStepsChecklist,
  VoteStepper,
} from '@/components/ui-kit';
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogFooter,
  DialogTitle,
  DialogDescription,
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent,
  Tooltip,
  TooltipTrigger,
  TooltipContent,
  TooltipProvider,
} from '@/components/ui-kit';
import { cn } from '@/lib/utils';
import type { SessionStage } from '@/types';

// ---------------------------------------------------------------------------
// БЛОК 1: Хедер и навигация страницы
// ---------------------------------------------------------------------------

const STAGES: SessionStage[] = [
  'DISCUSSION',
  'VOTING_ROUND_1',
  'REFINEMENT',
  'FINAL_VOTE',
  'COMPLETED',
];

const SECTION_NAV = [
  { id: 'buttons', label: 'Button' },
  { id: 'badges', label: 'Badge' },
  { id: 'inputs', label: 'Input' },
  { id: 'cards', label: 'Card' },
  { id: 'avatars', label: 'Avatar' },
  { id: 'skeletons', label: 'Skeleton' },
  { id: 'dialog', label: 'Dialog' },
  { id: 'tabs', label: 'Tabs' },
  { id: 'tooltip', label: 'Tooltip' },
  { id: 'stage-indicator', label: 'StageIndicator' },
  { id: 'session-timer', label: 'SessionTimer' },
  { id: 'next-steps', label: 'NextStepsChecklist' },
  { id: 'vote-stepper', label: 'VoteStepper' },
  { id: 'standards', label: 'Стандарты вёрстки' },
];

// ---------------------------------------------------------------------------
// БЛОК 2: Button — все варианты и состояния
// ---------------------------------------------------------------------------

const ButtonDemo: React.FC = () => {
  const [loading, setLoading] = useState(false);

  const handleLoading = () => {
    setLoading(true);
    setTimeout(() => setLoading(false), 2000);
  };

  return (
    <section id="buttons" className="scroll-mt-16">
      <h2 className="text-xl font-semibold text-neutral-900 mb-4">Button</h2>
      <div className="space-y-6">
        {/* Variants */}
        <div>
          <h3 className="text-sm font-medium text-neutral-600 mb-2">Варианты</h3>
          <div className="flex flex-wrap gap-3">
            <Button variant="primary">Primary</Button>
            <Button variant="secondary">Secondary</Button>
            <Button variant="ghost">Ghost</Button>
            <Button variant="danger">Danger</Button>
            <Button variant="outline">Outline</Button>
          </div>
        </div>

        {/* Sizes */}
        <div>
          <h3 className="text-sm font-medium text-neutral-600 mb-2">Размеры</h3>
          <div className="flex items-center gap-3">
            <Button variant="primary" size="sm">Small</Button>
            <Button variant="primary" size="md">Medium</Button>
            <Button variant="primary" size="lg">Large</Button>
          </div>
        </div>

        {/* States */}
        <div>
          <h3 className="text-sm font-medium text-neutral-600 mb-2">Состояния</h3>
          <div className="flex flex-wrap gap-3">
            <Button variant="primary">Default</Button>
            <Button variant="primary" loading={loading} onClick={handleLoading}>
              Loading
            </Button>
            <Button variant="primary" disabled>Disabled</Button>
            <Button variant="primary" fullWidth>Full Width</Button>
          </div>
        </div>
      </div>
    </section>
  );
};

// ---------------------------------------------------------------------------
// БЛОК 3: Badge — все варианты
// ---------------------------------------------------------------------------

const BadgeDemo: React.FC = () => {
  return (
    <section id="badges" className="scroll-mt-16">
      <h2 className="text-xl font-semibold text-neutral-900 mb-4">Badge</h2>
      <div className="space-y-6">
        {/* Stage badges */}
        <div>
          <h3 className="text-sm font-medium text-neutral-600 mb-2">Этапы</h3>
          <div className="flex flex-wrap gap-2">
            <Badge variant="discussion">Обсуждение</Badge>
            <Badge variant="voting">Голосование</Badge>
            <Badge variant="refinement">Доработка</Badge>
            <Badge variant="final">Финал</Badge>
            <Badge variant="completed">Завершено</Badge>
          </div>
        </div>

        {/* Default badges */}
        <div>
          <h3 className="text-sm font-medium text-neutral-600 mb-2">Стандартные</h3>
          <div className="flex flex-wrap gap-2">
            <Badge variant="default">Default</Badge>
            <Badge variant="outline">Outline</Badge>
          </div>
        </div>
      </div>
    </section>
  );
};

// ---------------------------------------------------------------------------
// БЛОК 4: Input — все состояния
// ---------------------------------------------------------------------------

const InputDemo: React.FC = () => {
  const [value, setValue] = useState('');

  return (
    <section id="inputs" className="scroll-mt-16">
      <h2 className="text-xl font-semibold text-neutral-900 mb-4">Input</h2>
      <div className="space-y-6 max-w-md">
        {/* Default */}
        <div>
          <h3 className="text-sm font-medium text-neutral-600 mb-2">Стандартный</h3>
          <Input
            label="Текстовое поле"
            placeholder="Введите текст..."
            value={value}
            onChange={(e) => setValue(e.target.value)}
          />
        </div>

        {/* With error */}
        <div>
          <h3 className="text-sm font-medium text-neutral-600 mb-2">С ошибкой</h3>
          <Input
            label="Ошибка валидации"
            placeholder="Некорректный email"
            value=""
            onChange={() => {}}
            error="Некорректный формат email"
          />
        </div>

        {/* With hint */}
        <div>
          <h3 className="text-sm font-medium text-neutral-600 mb-2">С подсказкой</h3>
          <Input
            label="Пароль"
            type="password"
            placeholder="Минимум 8 символов"
            value=""
            onChange={() => {}}
            hint="Используйте буквы и цифры"
          />
        </div>

        {/* Disabled */}
        <div>
          <h3 className="text-sm font-medium text-neutral-600 mb-2">Заблокированный</h3>
          <Input
            label="Заблокировано"
            placeholder="Недоступно для ввода"
            value=""
            onChange={() => {}}
            disabled
          />
        </div>
      </div>
    </section>
  );
};

// ---------------------------------------------------------------------------
// БЛОК 5: Card — варианты с accentColor
// ---------------------------------------------------------------------------

const CardDemo: React.FC = () => {
  return (
    <section id="cards" className="scroll-mt-16">
      <h2 className="text-xl font-semibold text-neutral-900 mb-4">Card</h2>
      <div className="space-y-4">
        {/* Default card */}
        <Card title="Обычная карточка">
          <p className="text-sm text-neutral-600">
            Базовая карточка с заголовком и контентом.
          </p>
        </Card>

        {/* Stage accent cards */}
        <div>
          <h3 className="text-sm font-medium text-neutral-600 mb-2">С акцентом этапа</h3>
          <div className="space-y-3">
            <Card title="Обсуждение" accentColor="discussion">
              <p className="text-sm text-neutral-600">Этап сбора идей.</p>
            </Card>
            <Card title="Голосование" accentColor="voting">
              <p className="text-sm text-neutral-600">Этап голосования.</p>
            </Card>
            <Card title="Доработка" accentColor="refinement">
              <p className="text-sm text-neutral-600">Этап доработки финалистов.</p>
            </Card>
            <Card title="Финал" accentColor="final">
              <p className="text-sm text-neutral-600">Финальное голосование.</p>
            </Card>
            <Card title="Завершено" accentColor="completed">
              <p className="text-sm text-neutral-600">Сессия завершена.</p>
            </Card>
          </div>
        </div>
      </div>
    </section>
  );
};

// ---------------------------------------------------------------------------
// БЛОК 6: Avatar + AvatarGroup
// ---------------------------------------------------------------------------

const AvatarDemo: React.FC = () => {
  const avatars = [
    { userId: 'u1', name: 'Алексей Иванов' },
    { userId: 'u2', name: 'Мария Петрова' },
    { userId: 'u3', name: 'Дмитрий Сидоров' },
    { userId: 'u4', name: 'Елена Козлова' },
    { userId: 'u5', name: 'Олег Новиков' },
    { userId: 'u6', name: 'Анна Смирнова' },
  ];

  return (
    <section id="avatars" className="scroll-mt-16">
      <h2 className="text-xl font-semibold text-neutral-900 mb-4">Avatar</h2>
      <div className="space-y-6">
        {/* Sizes */}
        <div>
          <h3 className="text-sm font-medium text-neutral-600 mb-2">Размеры</h3>
          <div className="flex items-center gap-4">
            <Avatar userId="u1" name="Алексей" size="sm" />
            <span className="text-xs text-neutral-500">sm</span>
            <Avatar userId="u1" name="Алексей" size="md" />
            <span className="text-xs text-neutral-500">md</span>
            <Avatar userId="u1" name="Алексей" size="lg" />
            <span className="text-xs text-neutral-500">lg</span>
          </div>
        </div>

        {/* Group */}
        <div>
          <h3 className="text-sm font-medium text-neutral-600 mb-2">Группа аватаров</h3>
          <AvatarGroup avatars={avatars} max={4} />
        </div>
      </div>
    </section>
  );
};

// ---------------------------------------------------------------------------
// БЛОК 7: Skeleton — loading-состояния
// ---------------------------------------------------------------------------

const SkeletonDemo: React.FC = () => {
  return (
    <section id="skeletons" className="scroll-mt-16">
      <h2 className="text-xl font-semibold text-neutral-900 mb-4">Skeleton</h2>
      <div className="space-y-4">
        <Card>
          <div className="flex items-center gap-3 mb-3">
            <Skeleton className="w-10 h-10 rounded-full" />
            <div className="flex-1">
              <Skeleton className="h-4 w-32 mb-2" />
              <Skeleton className="h-3 w-20" />
            </div>
          </div>
          <Skeleton className="h-4 w-full mb-2" />
          <Skeleton className="h-4 w-4/5 mb-2" />
          <Skeleton className="h-4 w-3/5" />
        </Card>
      </div>
    </section>
  );
};

// ---------------------------------------------------------------------------
// БЛОК 8: Dialog — модальное окно
// ---------------------------------------------------------------------------

const DialogDemo: React.FC = () => {
  return (
    <section id="dialog" className="scroll-mt-16">
      <h2 className="text-xl font-semibold text-neutral-900 mb-4">Dialog</h2>
      <Dialog>
        <DialogTrigger asChild>
          <Button variant="outline">Открыть диалог</Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Подтверждение действия</DialogTitle>
            <DialogDescription>
              Вы уверены, что хотите выполнить это действие? Это действие нельзя отменить.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="secondary">Отмена</Button>
            <Button variant="primary">Подтвердить</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </section>
  );
};

// ---------------------------------------------------------------------------
// БЛОК 9: Tabs — вкладки
// ---------------------------------------------------------------------------

const TabsDemo: React.FC = () => {
  return (
    <section id="tabs" className="scroll-mt-16">
      <h2 className="text-xl font-semibold text-neutral-900 mb-4">Tabs</h2>
      <Tabs defaultValue="ideas">
        <TabsList>
          <TabsTrigger value="ideas">Идеи</TabsTrigger>
          <TabsTrigger value="votes">Голоса</TabsTrigger>
          <TabsTrigger value="leaders">Лидеры</TabsTrigger>
        </TabsList>
        <div className="mt-4 p-4 border border-neutral-200 rounded-md bg-white">
          <TabsContent value="ideas" className="text-sm text-neutral-600">
            Список всех идей, созданных участниками сессии.
          </TabsContent>
          <TabsContent value="votes" className="text-sm text-neutral-600">
            Статистика голосов по каждой идее.
          </TabsContent>
          <TabsContent value="leaders" className="text-sm text-neutral-600">
            Топ идей по количеству полученных голосов.
          </TabsContent>
        </div>
      </Tabs>
    </section>
  );
};

// ---------------------------------------------------------------------------
// БЛОК 10: Tooltip — подсказки
// ---------------------------------------------------------------------------

const TooltipDemo: React.FC = () => {
  return (
    <section id="tooltip" className="scroll-mt-16">
      <h2 className="text-xl font-semibold text-neutral-900 mb-4">Tooltip</h2>
      <TooltipProvider>
        <div className="flex items-center gap-4">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="outline" size="sm">Наведи на меня</Button>
            </TooltipTrigger>
            <TooltipContent>
              <p className="text-sm">Это подсказка</p>
            </TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="secondary" size="sm">Ещё одна</Button>
            </TooltipTrigger>
            <TooltipContent>
              <p className="text-sm">Вторая подсказка</p>
            </TooltipContent>
          </Tooltip>
        </div>
      </TooltipProvider>
    </section>
  );
};

// ---------------------------------------------------------------------------
// БЛОК 11: StageIndicator
// ---------------------------------------------------------------------------

const StageIndicatorDemo: React.FC = () => {
  const [currentStage, setCurrentStage] = useState<SessionStage>('DISCUSSION');

  return (
    <section id="stage-indicator" className="scroll-mt-16">
      <h2 className="text-xl font-semibold text-neutral-900 mb-4">StageIndicator</h2>
      <div className="space-y-4">
        <StageIndicator currentStage={currentStage} />
        <div className="flex flex-wrap gap-2">
          {STAGES.map((stage) => (
            <Button
              key={stage}
              variant={stage === currentStage ? 'primary' : 'outline'}
              size="sm"
              onClick={() => setCurrentStage(stage)}
            >
              {stage}
            </Button>
          ))}
        </div>
      </div>
    </section>
  );
};

// ---------------------------------------------------------------------------
// БЛОК 12: SessionTimer
// ---------------------------------------------------------------------------

const SessionTimerDemo: React.FC = () => {
  return (
    <section id="session-timer" className="scroll-mt-16">
      <h2 className="text-xl font-semibold text-neutral-900 mb-4">SessionTimer</h2>
      <div className="space-y-4">
        {/* With deadline */}
        <div>
          <h3 className="text-sm font-medium text-neutral-600 mb-2">С таймером</h3>
          <SessionTimer
            stageDeadline={new Date(Date.now() + 300000).toISOString()}
            serverOffset={0}
          />
        </div>

        {/* Expired */}
        <div>
          <h3 className="text-sm font-medium text-neutral-600 mb-2">Завершённый</h3>
          <SessionTimer
            stageDeadline={new Date(Date.now() - 10000).toISOString()}
            serverOffset={0}
          />
        </div>

        {/* Null */}
        <div>
          <h3 className="text-sm font-medium text-neutral-600 mb-2">Без таймера</h3>
          <SessionTimer stageDeadline={null} serverOffset={0} />
        </div>
      </div>
    </section>
  );
};

// ---------------------------------------------------------------------------
// БЛОК 13: NextStepsChecklist
// ---------------------------------------------------------------------------

const NextStepsChecklistDemo: React.FC = () => {
  const [items, setItems] = useState([
    { id: 's1', text: 'Провести встречу с командой', done: true },
    { id: 's2', text: 'Составить план реализации', done: false },
    { id: 's3', text: 'Назначить ответственных', done: false },
  ]);

  const handleAdd = useCallback((text: string) => {
    const id = `s${Date.now()}`;
    setItems((prev) => [...prev, { id, text, done: false }]);
  }, []);

  const handleToggle = useCallback((id: string) => {
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, done: !item.done } : item))
    );
  }, []);

  const handleRemove = useCallback((id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  }, []);

  return (
    <section id="next-steps" className="scroll-mt-16">
      <h2 className="text-xl font-semibold text-neutral-900 mb-4">NextStepsChecklist</h2>
      <Card>
        <NextStepsChecklist
          items={items}
          onAdd={handleAdd}
          onToggle={handleToggle}
          onRemove={handleRemove}
        />
      </Card>
    </section>
  );
};

// ---------------------------------------------------------------------------
// БЛОК 14: VoteStepper
// ---------------------------------------------------------------------------

const VoteStepperDemo: React.FC = () => {
  const [votes, setVotes] = useState({ limit: 3, finalists: 3, finalVotes: 2 });

  return (
    <section id="vote-stepper" className="scroll-mt-16">
      <h2 className="text-xl font-semibold text-neutral-900 mb-4">VoteStepper</h2>
      <div className="space-y-3 max-w-md">
        <VoteStepper
          label="Лимит голосов"
          hint="Голосов на участника за одну идею"
          value={votes.limit}
          min={1}
          max={10}
          onChange={(v) => setVotes((prev) => ({ ...prev, limit: v }))}
        />
        <VoteStepper
          label="Идей в доработку"
          hint="Количество финалистов"
          value={votes.finalists}
          min={1}
          max={10}
          onChange={(v) => setVotes((prev) => ({ ...prev, finalists: v }))}
        />
        <VoteStepper
          label="Голосов в финале"
          hint="Голосов на участника в финале"
          value={votes.finalVotes}
          min={1}
          max={10}
          onChange={(v) => setVotes((prev) => ({ ...prev, finalVotes: v }))}
        />
      </div>
    </section>
  );
};

// ---------------------------------------------------------------------------
// БЛОК 15: Стандарты вёрстки — spacing, colors, typography, radii, shadows, rules
// ---------------------------------------------------------------------------

const SPACING_SCALE: { unit: string; px: number; className: string }[] = [
  { unit: '1', px: 4, className: 'p-1' },
  { unit: '2', px: 8, className: 'p-2' },
  { unit: '3', px: 12, className: 'p-3' },
  { unit: '4', px: 16, className: 'p-4' },
  { unit: '5', px: 20, className: 'p-5' },
  { unit: '6', px: 24, className: 'p-6' },
  { unit: '8', px: 32, className: 'p-8' },
  { unit: '10', px: 40, className: 'p-10' },
  { unit: '12', px: 48, className: 'p-12' },
];

const COLOR_TOKENS: { name: string; hex: string; className: string }[] = [
  { name: 'foreground', hex: '#111827', className: 'bg-foreground' },
  { name: 'muted-foreground', hex: '#6B7280', className: 'bg-muted-foreground' },
  { name: 'surface', hex: '#FFFFFF', className: 'bg-surface' },
  { name: 'secondary', hex: '#F3F4F6', className: 'bg-secondary' },
  { name: 'surface-hover', hex: '#F9FAFB', className: 'bg-surface-hover' },
  { name: 'border', hex: '#E5E7EB', className: 'bg-border' },
  { name: 'input', hex: '#E5E7EB', className: 'bg-input' },
  { name: 'primary', hex: '#2563EB', className: 'bg-primary' },
  { name: 'primary-soft', hex: '#EFF6FF', className: 'bg-primary-soft' },
  { name: 'success', hex: '#10B981', className: 'bg-success' },
  { name: 'success-soft', hex: '#ECFDF5', className: 'bg-success-soft' },
  { name: 'danger', hex: '#EF4444', className: 'bg-danger' },
  { name: 'danger-soft', hex: '#FEF2F2', className: 'bg-danger-soft' },
  { name: 'warning', hex: '#F59E0B', className: 'bg-warning' },
  { name: 'warning-soft', hex: '#FFFBEB', className: 'bg-warning-soft' },
  { name: 'neutral-50', hex: '#F9FAFB', className: 'bg-neutral-50' },
  { name: 'neutral-100', hex: '#F3F4F6', className: 'bg-neutral-100' },
  { name: 'neutral-200', hex: '#E5E7EB', className: 'bg-neutral-200' },
  { name: 'neutral-400', hex: '#9CA3AF', className: 'bg-neutral-400' },
  { name: 'neutral-500', hex: '#6B7280', className: 'bg-neutral-500' },
  { name: 'neutral-700', hex: '#374151', className: 'bg-neutral-700' },
  { name: 'neutral-900', hex: '#111827', className: 'bg-neutral-900' },
];

const TYPOGRAPHY_SCALE: { name: string; px: number; lineHeight: string; className: string }[] = [
  { name: 'xs', px: 12, lineHeight: '1.4', className: 'text-xs' },
  { name: 'sm', px: 14, lineHeight: '1.5', className: 'text-sm' },
  { name: 'base', px: 16, lineHeight: '1.6', className: 'text-base' },
  { name: 'lg', px: 20, lineHeight: '1.5', className: 'text-lg' },
  { name: 'xl', px: 24, lineHeight: '1.4', className: 'text-xl' },
  { name: '2xl', px: 32, lineHeight: '1.3', className: 'text-2xl' },
];

const RADIUS_SCALE: { name: string; px: number; className: string }[] = [
  { name: 'sm', px: 6, className: 'rounded-sm' },
  { name: 'md', px: 10, className: 'rounded-md' },
  { name: 'lg', px: 16, className: 'rounded-lg' },
];

const SHADOWS: { name: string; className: string }[] = [
  { name: 'card', className: 'shadow-card' },
  { name: 'modal', className: 'shadow-modal' },
  { name: 'dropdown', className: 'shadow-dropdown' },
];

const StandardsDemo: React.FC = () => {
  return (
    <section id="standards" className="scroll-mt-16" aria-labelledby="standards-title">
      <h2 id="standards-title" className="text-xl font-semibold text-foreground mb-4">
        Стандарты вёрстки
      </h2>
      <div className="space-y-6">
        {/* Шкала отступов */}
        <div>
          <h3 className="text-sm font-medium text-muted-foreground mb-2">Шкала отступов</h3>
          <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-5">
            {SPACING_SCALE.map((item) => (
              <div key={item.unit} className="flex flex-col gap-1">
                <div className={`flex items-center justify-center border border-border bg-surface ${item.className}`}>
                  <div className="h-4 w-4 bg-secondary" aria-hidden="true" />
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-foreground">{item.unit}</span>
                  <span className="text-muted-foreground">{item.px}px</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Цветовые токены */}
        <div>
          <h3 className="text-sm font-medium text-muted-foreground mb-2">Цветовые токены</h3>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
            {COLOR_TOKENS.map((token) => (
              <div key={token.name} className="flex flex-col gap-1">
                <div className={`h-8 w-full border border-border ${token.className}`} aria-hidden="true" />
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="text-foreground">{token.name}</span>
                  <span className="text-muted-foreground">{token.hex}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Шкала типографики */}
        <div>
          <h3 className="text-sm font-medium text-muted-foreground mb-2">Шкала типографики</h3>
          <div className="space-y-2">
            {TYPOGRAPHY_SCALE.map((item) => (
              <div key={item.name} className="flex items-baseline justify-between gap-4">
                <span className={cn(item.className, 'text-foreground')}>Шкала размеров</span>
                <span className="text-xs text-muted-foreground">
                  {item.name} · {item.px}px · lh {item.lineHeight}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Радиусы */}
        <div>
          <h3 className="text-sm font-medium text-muted-foreground mb-2">Радиусы</h3>
          <div className="flex flex-wrap gap-3">
            {RADIUS_SCALE.map((item) => (
              <div key={item.name} className="flex flex-col gap-1">
                <div className={`h-12 w-12 border border-border bg-secondary ${item.className}`} aria-hidden="true" />
                <div className="flex items-center justify-between text-xs">
                  <span className="text-foreground">{item.name}</span>
                  <span className="text-muted-foreground">{item.px}px</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Тени */}
        <div>
          <h3 className="text-sm font-medium text-muted-foreground mb-2">Тени</h3>
          <div className="grid grid-cols-3 gap-4">
            {SHADOWS.map((item) => (
              <div key={item.name} className="flex flex-col gap-1">
                <div className={`h-12 w-full border border-border bg-surface rounded-md ${item.className}`} aria-hidden="true" />
                <div className="text-xs text-muted-foreground">{item.name}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Правила и исправления */}
        <Card title="Правила и исправления">
          <ul className="space-y-2 text-sm text-foreground">
            <li>
              <span className="font-medium">Spacing scale:</span> только единицы 1/2/3/4/5/6/8/10/12 — 4/8/12/16/20/24/32/40/48px
            </li>
            <li>
              <span className="font-medium">Font size:</span> xs 12px / sm 14px / base 16px / lg 20px / xl 24px / 2xl 32px
            </li>
            <li>
              <span className="font-medium">Radii:</span> sm 6px, md 10px, lg 16px
            </li>
            <li>
              <span className="font-medium">Shadows:</span> только card, modal, dropdown
            </li>
            <li>
              <span className="font-medium">Colors:</span> только токены — bg-white → bg-surface, text-neutral-900 → text-foreground, text-neutral-500 → text-muted-foreground, border-neutral-200 → border-border / border-input, bg-neutral-100 → bg-secondary, bg-neutral-50 → bg-surface-hover
            </li>
            <li>
              <span className="font-medium">Контраст:</span> текст не ниже 4.5:1
            </li>
            <li>
              <span className="font-medium">HSL-токены:</span> всегда в обёртке hsl(var(--token))
            </li>
          </ul>
        </Card>
      </div>
    </section>
  );
};

// ---------------------------------------------------------------------------
// БЛОК 16: Основной компонент галереи
// ---------------------------------------------------------------------------

export const ComponentGallery: React.FC = () => {
  const [activeSection, setActiveSection] = useState('buttons');

  const handleNavClick = useCallback((id: string) => {
    setActiveSection(id);
    const el = document.getElementById(id);
    el?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  return (
    <div className="min-h-screen bg-neutral-50">
      {/* Sticky Header */}
      <header className="sticky top-0 z-50 bg-white/95 backdrop-blur border-b border-neutral-200 shadow-card">
        <div className="max-w-6xl mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            <h1 className="text-lg font-semibold text-neutral-900">UI Kit — Галерея компонентов</h1>
            <span className="text-xs text-neutral-500 bg-neutral-100 px-2 py-1 rounded">
              DEV MODE
            </span>
          </div>

          {/* Navigation */}
          <nav className="flex gap-1 mt-3 overflow-x-auto pb-1" aria-label="Навигация по компонентам">
            {SECTION_NAV.map((section) => (
              <button
                key={section.id}
                onClick={() => handleNavClick(section.id)}
                className={cn(
                  'flex-shrink-0 px-3 py-1.5 text-xs font-medium rounded-md transition-colors',
                  activeSection === section.id
                    ? 'bg-primary text-white'
                    : 'text-neutral-600 hover:bg-neutral-100',
                )}
                aria-current={activeSection === section.id ? 'true' : undefined}
              >
                {section.label}
              </button>
            ))}
          </nav>
        </div>
      </header>

      {/* Content */}
      <main className="max-w-6xl mx-auto px-4 py-8 space-y-12">
        <ButtonDemo />
        <BadgeDemo />
        <InputDemo />
        <CardDemo />
        <AvatarDemo />
        <SkeletonDemo />
        <DialogDemo />
        <TabsDemo />
        <TooltipDemo />
        <StageIndicatorDemo />
        <SessionTimerDemo />
        <NextStepsChecklistDemo />
        <VoteStepperDemo />
        <StandardsDemo />
      </main>

      {/* Footer */}
      <footer className="border-t border-neutral-200 py-6 mt-12">
        <div className="max-w-6xl mx-auto px-4 text-center text-sm text-neutral-500">
          Сервис мозгового штурма — UI Kit • {new Date().getFullYear()}
        </div>
      </footer>
    </div>
  );
};
