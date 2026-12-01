# UI Kit — Сервис мозгового штурма

## Структура

```
client/src/components/ui/          # Примитивы
client/src/components/ui-kit/      # Галерея + документация
client/src/styles/design-tokens.css # Дизайн-токены
client/tailwind.config.js          # Конфиг Tailwind с токенами
```

## Дизайн-токены

Все компоненты используют токены из `design-tokens.css`. Хардкод `#hex` и `p-[18px]` запрещён.

### Цвета

- `primary` — основной синий (#2563EB)
- `success` — зелёный (#10B981)
- `warning` — жёлтый (#F59E0B)
- `danger` — красный (#EF4444)
- `neutral-50…900` — нейтральная шкала
- `stage-*` — цвета этапов (discussion, voting, refinement, final, completed)
- `foreground` — основной текст
- `primary-foreground` — текст на primary фоне
- `muted` / `muted-foreground` — приглушённые элементы
- `accent` / `accent-foreground` — акцентные элементы
- `secondary` / `secondary-foreground` — вторичные элементы
- `border` — границы
- `input` — границы полей ввода
- `surface` — фон карточек и поверхностей
- `background` — основной фон

### Радиусы

- `sm` — 6px, `md` — 10px, `lg` — 16px

### Тени

- `card`, `modal`, `dropdown`

## Компоненты

### Примитивы

| Компонент | Варианты | Описание |
|-----------|----------|----------|
| **Button** | `primary`, `secondary`, `ghost`, `danger`, `outline` | Кнопка с размерами sm/md/lg, loading |
| **Input** | — | Поле ввода с label, error, hint, icon |
| **Textarea** | — | Многострочное поле (shadcn) |
| **Card** | `accentColor: stage-*` | Карточка с заголовком и акцентной рамкой |
| **Badge** | `discussion`, `voting`, `refinement`, `final`, `completed`, `default`, `outline` | Метки этапов и статусов |
| **Avatar** | `sm`, `md`, `lg` + `src` | Аватар с инициалами или изображением |
| **AvatarGroup** | `max` | Группа аватаров с overflow |
| **Skeleton** | — | Заглушка загрузки |
| **Separator** | — | Разделитель |
| **Dialog** | — | Модальное окно (shadcn) |
| **DropdownMenu** | — | Выпадающее меню (shadcn) |
| **Tabs** | — | Вкладки (shadcn) |
| **Tooltip** | — | Подсказка (shadcn) |
| **ScrollArea** | — | Прокручиваемая область (shadcn) |
| **Toast** | — | Уведомления (shadcn) |

### Уникальные компоненты

| Компонент | Описание |
|-----------|----------|
| **StageIndicator** | Горизонтальный степпер этапов сессии |
| **SessionTimer** | Таймер обратного отсчёта с aria-live |
| **NextStepsChecklist** | Чек-лист «Первые шаги» для результата |
| **VoteStepper** | Степпер настроек голосования |

## Доступность

- Все интерактивные элементы имеют `focus-visible: ring-2 ring-primary`
- Контраст текста ≥ 4.5:1
- `aria-label`, `aria-live`, `role` где необходимо

## Язык

Все тексты интерфейса на русском.

## Импорт

Все компоненты доступны через единую точку экспорта:

```tsx
import {
  Button, Input, Card, Badge, Avatar, AvatarGroup,
  StageIndicator, SessionTimer, NextStepsChecklist, VoteStepper,
  Dialog, DialogTrigger, DialogContent,
  Tabs, TabsList, TabsTrigger, TabsContent,
  Tooltip, TooltipTrigger, TooltipContent, TooltipProvider,
  Textarea, ScrollArea, Skeleton, Separator,
  Toast, Toaster, useToast,
} from '@/components/ui-kit';
```

## Секция «Стандарты вёрстки» (галерея)

Добавлена в `ComponentGallery.tsx` (маршрут `/dev/ui-kit`, dev-only). Визуально демонстрирует:

- **Шкала отступов** — блоки p-1…p-12 (4/8/12/16/20/24/32/40/48px)
- **Цветовые токены** — свотчи foreground, muted-foreground, surface, secondary, surface-hover, border, input, primary, primary-soft, success, success-soft, danger, danger-soft, warning, warning-soft, neutral-50/100/200/400/500/700/900 с hex-подписями
- **Шкала типографики** — xs 12px / sm 14px / base 16px / lg 20px / xl 24px / 2xl 32px (с line-height)
- **Радиусы** — sm 6px, md 10px, lg 16px
- **Тени** — card, modal, dropdown
- **Правила и исправления** — сводка ключевых правил (spacing/fontSize scale, radii, shadows, color mapping, контраст ≥4.5:1, hsl(var(--token)))

Секция «чистая» по дизайн-системе: только токены, только spacing scale, без hex-цветов и off-scale значений в классах.

## Изменения (2025-11-29)

### Приведение к стандартам UI Kit

1. **Добавлены дизайн-токены:**
   - `--input` — токен для границ полей ввода
   - `--secondary` / `--secondary-foreground` — вторичные элементы
   - Токены добавлены в `design-tokens.css` и `tailwind.config.js`

2. **Обновлены компоненты:**
   - **Button**: заменил `text-white` на `text-primary-foreground`, `bg-neutral-100` на `bg-secondary`, `text-neutral-800` на `text-foreground`
   - **Input**: заменил `bg-white` на `bg-surface`, `border-neutral-200` на `border-input`, `text-neutral-800` на `text-foreground`, `text-neutral-400` на `text-muted-foreground`
   - **Card**: заменил `bg-white` на `bg-surface`, `border-neutral-200` на `border-border`, `text-neutral-800` на `text-foreground`
   - **Badge**: заменил `text-white` на `text-primary-foreground`, `text-neutral-800` на `text-foreground`, `border-neutral-300` на `border-border`
   - **VoteStepper**: заменил `bg-white` на `bg-surface`, `border-neutral-200` на `border-border`, `text-neutral-800` на `text-foreground`
   - **NextStepsChecklist**: заменил `text-white` на `text-primary-foreground`, `text-neutral-800` на `text-foreground`, `text-neutral-500` на `text-muted-foreground`
   - **SessionTimer**: заменил `text-neutral-600` на `text-muted-foreground`

3. **Принципы:**
   - Все цвета используют дизайн-токены через Tailwind классы
   - `bg-white` → `bg-surface` (поддерживает тёмную тему)
   - `text-white` → `text-primary-foreground` (семантический токен)
   - `text-neutral-800` → `text-foreground` (основной текст)
   - `text-neutral-500` → `text-muted-foreground` (приглушённый текст)
   - `border-neutral-200` → `border-border` / `border-input` (семантические границы)
