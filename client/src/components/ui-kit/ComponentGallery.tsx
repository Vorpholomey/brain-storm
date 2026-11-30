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
// БЛОК 15: Основной компонент галереи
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
