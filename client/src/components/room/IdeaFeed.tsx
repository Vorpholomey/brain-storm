import React, { useMemo, useCallback } from 'react';
import {
  Lightbulb,
  ArrowDownUp,
  Clock,
  User,
  Star,
} from 'lucide-react';
import { Tabs, TabsList, TabsTrigger } from '../ui/tabs';
import { IdeaCard } from './IdeaCard';
import type { CommentItem } from './CommentsThread';
import { Idea, SessionMode, SessionStage } from '../../types';

// ——— Types ———

export type SortMode = 'votes' | 'time' | 'mine' | 'finalists';

interface IdeaFeedProps {
  ideas: Idea[];
  currentStage: SessionStage;
  currentUserId: string;
  remainingVotes: number;
  ideaVotes: Record<string, { count: number; userIds: string[] }>;
  ideaComments?: Record<string, CommentItem[]>;
  onVote: (ideaId: string) => void;
  onAddComment?: (ideaId: string, text: string) => Promise<void>;
  // PERSONAL режим
  mode?: SessionMode;
  selectedIdeaId?: string | null;
  onSelectIdea?: (ideaId: string) => void;
  // Карта userId → name для отображения имён пользователей
  userNameMap?: Record<string, string>;
}

const SORT_OPTIONS: { key: SortMode; label: string; Icon: React.FC<{ className?: string }> }[] = [
  { key: 'votes', label: 'По голосам', Icon: ArrowDownUp },
  { key: 'time', label: 'По времени', Icon: Clock },
  { key: 'mine', label: 'Мои', Icon: User },
  { key: 'finalists', label: 'Финалисты', Icon: Star },
];

// ——— Component ———

export const IdeaFeed: React.FC<IdeaFeedProps> = React.memo(function IdeaFeed({
  ideas,
  currentStage,
  currentUserId,
  remainingVotes,
  ideaVotes,
  ideaComments,
  onVote,
  onAddComment,
  mode,
  selectedIdeaId,
  onSelectIdea,
  userNameMap,
}) {
  const [sortMode, setSortMode] = React.useState<SortMode>('time');

  const handleSortChange = useCallback((mode: SortMode) => {
    setSortMode(mode);
  }, []);

  const displayedIdeas = useMemo(() => {
    let filtered = ideas;

    // Фильтрация
    if (sortMode === 'mine') {
      filtered = ideas.filter((idea) => idea.authorId === currentUserId);
    } else if (sortMode === 'finalists') {
      filtered = ideas.filter((idea) => idea.status === 'FINALIST');
    }

    // Сортировка
    const sorted = [...filtered].sort((a, b) => {
      if (sortMode === 'votes') {
        const aCount = ideaVotes[a.id]?.count ?? 0;
        const bCount = ideaVotes[b.id]?.count ?? 0;
        return bCount - aCount;
      }
      // По времени (новые сверху) — дефолт
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });

    return sorted;
  }, [ideas, sortMode, currentUserId, ideaVotes]);

  return (
    <section aria-label="Список идей" className="flex flex-col gap-4">
      {/* ——— Sort bar ——— */}
      <Tabs value={sortMode} onValueChange={(v) => handleSortChange(v as SortMode)}>
        <TabsList className="flex flex-wrap h-auto bg-muted/50">
          {SORT_OPTIONS.map(({ key, label, Icon }) => (
            <TabsTrigger
              key={key}
              value={key}
              className="flex items-center gap-1.5 data-[state=active]:bg-background data-[state=active]:text-foreground"
            >
              <Icon className="w-4 h-4" aria-hidden="true" />
              {label}
            </TabsTrigger>
          ))}
        </TabsList>

        {/* ——— Ideas grid ——— */}
        <div className="mt-4">
          {displayedIdeas.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
          {displayedIdeas.map((idea, index) => {
            const voteData = ideaVotes[idea.id];
            const voteCount = voteData?.count ?? 0;
            const votingUserIds = voteData?.userIds ?? [];
            const hasVoted = votingUserIds.includes(currentUserId);
            const comments = ideaComments?.[idea.id];

            return (
              <IdeaCard
                key={idea.id ?? `idea-${index}`}
                idea={idea}
                currentStage={currentStage}
                remainingVotes={remainingVotes}
                hasVoted={hasVoted}
                voteCount={voteCount}
                votingUserIds={votingUserIds}
                comments={comments}
                onVote={onVote}
                onAddComment={onAddComment}
                mode={mode}
                selectedIdeaId={selectedIdeaId}
                onSelectIdea={onSelectIdea}
                userNameMap={userNameMap}
              />
            );
          })}
            </div>
          ) : (
            /* ——— Empty state ——— */
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <div className="flex items-center justify-center w-16 h-16 mb-4 bg-muted rounded-md">
                <Lightbulb className="w-8 h-8 text-muted-foreground" aria-hidden="true" />
              </div>
              <h3 className="text-lg font-semibold text-foreground mb-1">
                Пока нет идей
              </h3>
              <p className="text-sm text-muted-foreground max-w-xs">
                Будьте первым — поделитесь своей идеей с остальными участниками.
              </p>
            </div>
          )}
        </div>
      </Tabs>
    </section>
  );
});
