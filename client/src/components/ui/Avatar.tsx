import React from 'react';
import { cn } from '@/lib/utils';

const avatarSizes: Record<string, { className: string; textSize: string }> = {
  sm: { className: 'w-8 h-8', textSize: 'text-xs' },
  md: { className: 'w-10 h-10', textSize: 'text-sm' },
  lg: { className: 'w-12 h-12', textSize: 'text-base' },
};

const avatarColors = [
  'bg-stage-discussion',
  'bg-stage-voting',
  'bg-stage-refinement',
  'bg-stage-final',
  'bg-stage-completed',
  'bg-neutral-600',
  'bg-neutral-700',
  'bg-neutral-800',
];

function getColorIndex(userId: string): number {
  if (!userId) return 5;
  let hash = 0;
  for (let i = 0; i < userId.length; i++) {
    hash = (hash * 31 + userId.charCodeAt(i)) | 0;
  }
  return Math.abs(hash) % avatarColors.length;
}

function getInitials(name: string): string {
  if (!name) return '?';
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
  }
  return parts[0]?.slice(0, 2).toUpperCase() ?? '?';
}

export interface AvatarProps {
  userId: string;
  name: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  src?: string;
}

export const Avatar: React.FC<AvatarProps> = ({
  userId,
  name,
  size = 'md',
  className,
  src,
}) => {
  const colorClass = avatarColors[getColorIndex(userId)];
  const { className: sizeClass, textSize } = avatarSizes[size];

  return src ? (
    <img
      src={src}
      alt={name}
      title={name}
      className={cn('inline-flex items-center justify-center rounded-md object-cover flex-shrink-0', sizeClass, className)}
    />
  ) : (
    <span
      className={cn('inline-flex items-center justify-center rounded-md font-medium text-white flex-shrink-0', sizeClass, textSize, colorClass, className)}
      title={name}
    >
      {getInitials(name)}
    </span>
  );
};

export interface AvatarItem {
  userId: string;
  name: string;
  src?: string;
}

export interface AvatarGroupProps {
  avatars: AvatarItem[];
  max?: number;
  className?: string;
}

export const AvatarGroup: React.FC<AvatarGroupProps> = ({
  avatars,
  max = 4,
  className,
}) => {
  const visible = avatars.slice(0, max);
  const overflow = avatars.length - max;

  return (
    <div className={cn('flex items-center -ml-2', className)}>
      {visible.map((item) => (
        <Avatar key={item.userId} userId={item.userId} name={item.name} size="sm" src={item.src} />
      ))}
      {overflow > 0 && (
        <span className="inline-flex items-center justify-center rounded-md bg-neutral-400 text-white text-xs font-medium w-8 h-8 -ml-2 first:ml-0">
          +{overflow}
        </span>
      )}
    </div>
  );
};
