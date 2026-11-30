// ===================================================================
// UI Kit — Реэкспорт всех компонентов
// ===================================================================

// Примитивы (shadcn + кастом)
export { Button } from '../ui/Button';
export type { ButtonProps } from '../ui/Button';

export { Input } from '../ui/Input';
export type { InputProps } from '../ui/Input';

export { Card } from '../ui/Card';
export type { CardProps, CardAccentColor } from '../ui/Card';

export { Badge } from '../ui/Badge';
export type { BadgeProps, BadgeVariant } from '../ui/Badge';

export { Avatar, AvatarGroup } from '../ui/Avatar';
export type { AvatarProps, AvatarItem, AvatarGroupProps } from '../ui/Avatar';

export { Skeleton } from '../ui/skeleton';
export { Separator } from '../ui/separator';

// shadcn-компоненты
export {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogFooter,
  DialogTitle,
  DialogDescription,
  DialogClose,
} from '../ui/dialog';

export {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
} from '../ui/dropdown-menu';

export {
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent,
} from '../ui/tabs';

export {
  Tooltip,
  TooltipTrigger,
  TooltipContent,
  TooltipProvider,
} from '../ui/tooltip';

export { Textarea } from '../ui/textarea';

export { ScrollArea } from '../ui/scroll-area';

export { Toast, ToastAction, ToastClose, ToastTitle, ToastDescription, ToastProvider } from '../ui/toast';
export { Toaster } from '../ui/toaster';
export { useToast, toast } from '@/hooks/use-toast';

// Уникальные компоненты
export { StageIndicator } from '../ui/StageIndicator';
export type { StageIndicatorProps } from '../ui/StageIndicator';

export { SessionTimer } from '../ui/SessionTimer';
export type { SessionTimerProps } from '../ui/SessionTimer';

export { NextStepsChecklist } from '../ui/NextStepsChecklist';
export type { NextStepsChecklistProps, NextStepItem } from '../ui/NextStepsChecklist';

export { VoteStepper } from '../ui/VoteStepper';
export type { VoteStepperProps } from '../ui/VoteStepper';

// Галерея (dev only)
export { ComponentGallery } from './ComponentGallery';
