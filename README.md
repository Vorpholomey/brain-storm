# Brain Storm

Платформа для организации мозговых штурмов. Организатор создаёт сессии по заданной теме, участники предлагают идеи, голосуют за них, комментируют и обсуждают. Система поддерживает несколько режимов (QUICK, TEAM, ASYNC, PERSONAL), многоступенчатое голосование с выделением финалистов, а также асинхронную работу и личные сессии.

## Режимы сессий

| Режим | Описание |
|-------|----------|
| **QUICK** | Быстрый режим — стандартный сценарий: обсуждение → голосование → доработка → финал. Подходит для одиночной работы или небольших команд в реальном времени. |
| **TEAM** | Командный режим — стандартный сценарий с акцентом на совместную работу: все участники видят presence (кто онлайн), голоса других, могут обсуждать в комментариях. |
| **ASYNC** | Асинхронный режим — участники работают в своём темпе. Вместо обратного отсчёта отображается блок дедлайнов [`DeadlinesBlock`](client/src/components/room/DeadlinesBlock.tsx:1) с абсолютными датами/времени для каждого этапа. При просрочке дедлайна появляется предупреждение, но участник может оставить поздний голос. |
| **PERSONAL** | Личный режим — скрытие presence и голосов других участников. Доступен блок заметок [`NotesPanel`](client/src/components/room/NotesPanel.tsx:1) (сохраняется в localStorage). На каждой идее появляется кнопка «Выбрать» для отметки понравившихся идей. Организатор может выбрать финальную идею через `POST /ideas/:id/select`. |

## UI Kit

Фронтенд использует единую систему дизайн-токенов и набор компонентов (UI Kit).

- **Дизайн-токены**: [`design-tokens.css`](client/src/styles/design-tokens.css:1) — CSS-переменные для цветов, радиусов, теней, типографики
- **Tailwind конфиг**: [`tailwind.config.js`](client/tailwind.config.js:1) — маппинг токенов в Tailwind-классы
- **UI Kit**: [`client/src/components/ui-kit/`](client/src/components/ui-kit/index.ts:1) — реэкспорт всех компонентов, галерея, документация
- **Примитивы**: [`client/src/components/ui/`](client/src/components/ui/Button.tsx:1) — Button, Input, Card, Badge, Avatar, Dialog, Tabs и другие
- **Правила**: [`.roo/rules-design-system/rules-disigner.md`](.roo/rules-design-system/rules-disigner.md:1)

### Принципы

- Все компоненты используют дизайн-токены (запрещён хардкод `#hex` и `p-[18px]`)
- Семантические токены: `foreground`, `primary-foreground`, `muted-foreground`, `surface`, `border`, `input`
- Поддержка тёмной темы (токены переопределяются в `.dark`)
- `focus-visible: ring-2 ring-primary` на всех интерактивных элементах
- Контраст текста ≥ 4.5:1

## Аудит вёрстки по дизайн-системе

Выполнен полный аудит всех страниц приложения на соответствие стандартам дизайн-системы (`.roo/rules-design-system/rules-disigner.md`) и применены все найденные исправления.

### Охват

Проверены все страницы: Landing, Auth, Dashboard, SessionRoom, SessionResult, CreateSessionWizard (все шаги wizard) и компоненты `client/src/components/room/`, `client/src/components/sessions/`.

### Категории нарушений и их исправление

- **Off-scale отступы** — `py-1.5`, `py-0.5`, `mt-0.5`, `gap-1.5`, `h-0.5`, `py-2.5`, `py-16`, `padding 4rem/10rem` приведены к spacing scale (4/8/12/16/20/24/32/40/48 px).
- **Hex-цвета в CSS-модулях** — в [`LandingPage.module.css`](client/src/pages/LandingPage.module.css:1), [`SessionRoom.module.css`](client/src/pages/SessionRoom.module.css:1), [`AuthPage.module.css`](client/src/pages/AuthPage.module.css:1) hex-цвета заменены на design tokens.
- **Критический баг с токенами** — в [`design-tokens.css`](client/src/styles/design-tokens.css:1) цветовые токены заданы как HSL-триплеты (напр. `--foreground: 210 40% 7%`), поэтому `var(--token)` без `hsl()` в CSS-модулях отбрасывался браузером как невалидное и цвета не применялись. Исправлено: обёртка `hsl(var(--token))` для всех цветовых токенов в CSS-модулях.
- **Не-семантические цвета** — `bg-white`, `text-neutral-*`, `border-neutral-*` заменены на токены (`bg-surface`, `text-foreground`, `text-muted-foreground`, `border-border`, `border-input`, `bg-secondary`, `bg-surface-hover`).
- **Контраст** — `text-neutral-300`/`text-neutral-400` (≈1.5–2.5:1) заменены на `text-muted-foreground` (≥4.5:1).
- **Off-scale font-size** — `0.6875rem`, `0.7rem`, `0.8125rem`, `1.125rem`, `1.75rem`, `3.5rem` и line-height `1.15` приведены к шкале (12/14/16/20/24/32 px, line-height из токенов).
- **Радиусы и тени** — `8px`/`12px` → `var(--radius-sm)`/`var(--radius-md)`; `shadow-sm`/`shadow-2xl` → `shadow-card`/`shadow-modal`/`shadow-dropdown`.
- **Магическая геометрия** — `320px` → `20rem`, `180px` → `min-w-44`, `max-h-[500px]` → `max-h-72`, `min-h-[60px]` → `min-h-16`, `sm:max-h-[90vh]` → `sm:max-h-96`, `top-[64px]` → `top-16`; удалён конфликтующий inline style.
- **A11y** — добавлен `focus-visible:ring-primary` на интерактивный элемент RoomHeader.
- **Семантические цвета** — `emerald`/`blue`/`amber`/`green`/`red` заменены на success/primary/warning/danger токены (`bg-success-soft`, `bg-primary-soft`, `bg-warning-soft`, `bg-danger-soft`).

### UI Kit

В [`ComponentGallery.tsx`](client/src/components/ui-kit/ComponentGallery.tsx:1) добавлена секция «Стандарты вёрстки» (`id="standards"`): визуализация spacing scale, цветовых токенов (22 свотча), typography scale, радиусов, теней и сводки правил. Доступна по `/dev/ui-kit` в dev-режиме.

### QA

Проверка через MCP Playwright: Landing, Auth, Dashboard, SessionRoom (в двух стадиях). Скриншоты — в `qa-screenshots/`, отчёт — [`qa-report-design-system.md`](qa-report-design-system.md:1).

### Проверки

`tsc --noEmit` и `npm run build` проходят без ошибок.

## Стек

- **Node.js 20** + **TypeScript** (strict mode)
- **Fastify** — HTTP-фреймворк
- **PostgreSQL 16** — реляционная база данных
- **Prisma** — ORM и миграции
- **@fastify/websocket** — WebSocket для реального времени
- **JWT** (jsonwebtoken) — аутентификация (access + refresh токены)
- **Zod** — валидация входных данных
- **Pino** — логирование
- **Vitest** — тесты
- **bcryptjs** — хеширование паролей
- **@fastify/swagger** + **@fastify/swagger-ui** — Swagger/OpenAPI документация

## Структура проекта

```
brain-storm/
├── server/                  # Бэкенд-сервер
│   ├── prisma/
│   │   └── schema.prisma    # Схема базы данных (Prisma)
│   ├── src/
│   │   ├── index.ts         # Точка входа, инициализация Fastify
│   │   ├── db/
│   │   │   └── client.ts    # Prisma Client
│   │   ├── lib/
│   │   │   ├── jwt.ts       # Генерация и верификация JWT
│   │   │   ├── logger.ts    # Настройка Pino
│   │   │   └── password.ts  # Хеширование / сравнение паролей
│   │   ├── middleware/
│   │   │   ├── auth.ts      # Проверка JWT-аутентификации
│   │   │   ├── errorHandler.ts  # Глобальный обработчик ошибок
│   │   │   └── validate.ts  # Валидация запросов через Zod
│   │   ├── services/
│   │   │   └── sessionService.ts  # Бизнес-логика сессий
│   │   ├── ws/
│   │   │   ├── socket.ts    # Настройка WebSocket (@fastify/websocket)
│   │   │   ├── handlers.ts  # Обработчики событий (join, leave, idea, vote)
│   │   │   └── rooms.ts     # Управление комнатами и онлайн-пользователями
│   │   └── routes/
│   │       ├── auth.ts      # Эндпоинты аутентификации
│   │       └── sessions.ts  # REST API сессий
│   ├── .env.example         # Пример переменных окружения
│   ├── package.json
│   └── tsconfig.json
└── shared/
    └── types.ts             # Общие TypeScript-типы (User, Session, Idea, Vote, Comment и т.д.)
```

## Быстрый старт

```bash
# 1. Скопируйте файл окружения
cp server/.env.example server/.env

# 2. Установите зависимости
cd server && npm install

# 3. Сгенерируйте Prisma Client
npx prisma generate

# 4. Запустите миграции базы данных
npx prisma migrate dev

# 5. Запустите сервер в режиме разработки
npm run dev
```

Сервер будет доступен по адресу `http://localhost:3000`.

### Swagger документация

API задокументировано с помощью Swagger/OpenAPI. Интерактивная документация доступна по адресу:

```
http://localhost:3000/api-docs
```

OpenAPI JSON-спецификация:

```
http://localhost:3000/api-docs/json
```

Эндпоинты сгруппированы по тегам:
- **Authentication** — регистрация, вход, выход, обновление токенов (5 эндпоинтов)
- **Sessions** — создание, запуск, управление сессиями (7 эндпоинтов)
- **Ideas** — CRUD идей, комментарии, структурирование через LLM (7 эндпоинтов)

### Настройка прокси фронтенда

Фронтенд (Vite) работает на порту 5173 и использует прокси для пересылки API-запросов на бэкенд. Порт бэкенда **не захардкожен** — [`vite.config.ts`](client/vite.config.ts) загружает переменные окружения из корневого `.env` (через `loadEnv`) и использует `SERVER_PORT` для формирования адреса прокси (по умолчанию `3000`):

```ts
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, path.resolve(__dirname, '..'), '');
  const serverTarget = `http://localhost:${env.SERVER_PORT || '3000'}`;
  // ...
  server: {
    proxy: {
      '/api': {
        target: serverTarget,
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, ''),
      },
    },
  },
});
```

Опция `rewrite` удаляет префикс `/api` при пересылке запроса на сервер. Таким образом, запрос с клиента `POST /api/auth/login` превращается в `POST /auth/login` на бэкенде.

При изменении `SERVER_PORT` в `.env` достаточно перезапустить Vite dev-сервер — конфиг прокси подхватит новое значение автоматически.

## API Endpoints

### Аутентификация (`/auth`)

| Метод   | Путь            | Описание                        | Аутентификация |
|---------|-----------------|---------------------------------|----------------|
| POST    | `/auth/register` | Регистрация нового пользователя | Нет            |
| POST    | `/auth/login`    | Вход по email + пароль          | Нет            |
| POST    | `/auth/refresh`  | Обновление access-токена        | Нет (refresh-токен в cookie) |
| POST    | `/auth/logout`   | Выход (удаление refresh-токена) | Да (опционально) |
| GET     | `/auth/me`       | Получить данные текущего пользователя | Да       |

### Сессии (`/sessions`)

Все endpoints требуют аутентификации (access-токен в cookie).

| Метод   | Путь                | Описание                                                    | Аутентификация |
|---------|---------------------|-------------------------------------------------------------|----------------|
| POST    | `/sessions`         | Создать сессию (topic, mode, config)                        | Да             |
| GET     | `/sessions`         | Список сессий пользователя (где он участник или организатор) | Да             |
| GET     | `/sessions/:id`     | Детали сессии (идеи, голоса, участники)                     | Да             |
| POST    | `/sessions/:id/join`| Присоединиться к сессии (идемпотентно)                      | Да             |
| POST    | `/sessions/:id/start`| Запустить сессию (только организатор)                       | Да             |
| POST    | `/sessions/:id/advance`| Перейти к следующему этапу (только организатор)          | Да             |

#### Создание сессии — валидация config

| Поле                      | Тип    | Ограничения             |
|---------------------------|--------|-------------------------|
| `config.voteLimit`        | number | 1–10                    |
| `config.finalistsCount`   | number | 1–10                    |
| `config.discussionDurationMin` | number | > 0                   |
| `config.votingDurationMin`    | number | > 0                   |
| `config.refinementDurationMin`| number| > 0                   |
| `mode`                    | string | QUICK, TEAM, ASYNC, PERSONAL |

### WebSocket (`/ws`)

Подключение через WebSocket к `ws://localhost:3000/ws?token=<access_token>`.

Токен также можно передать в cookie `access_token`.

#### Клиент → Сервер

| Событие        | Payload                                    | Описание                           |
|----------------|--------------------------------------------|------------------------------------|
| `join_session` | `{ sessionId: string }`                    | Присоединиться к комнате сессии    |
| `leave_session`| `{ sessionId?: string }`                   | Выйти из комнаты                   |
| `create_idea`  | `{ title: string, content: string }`       | Создать идею в текущей сессии      |
| `cast_vote`    | `{ ideaId: string }`                       | Подать голос за идею               |

#### Сервер → Клиент

| Событие          | Payload                                    | Описание                           |
|------------------|--------------------------------------------|------------------------------------|
| `session_state`  | `{ ...session, ideas, members, onlineUsers }` | Текущее состояние сессии (при join) |
| `online_users`   | `{ onlineUsers: string[] }`                | Обновление списка онлайн-участников|
| `idea_created`   | `{ idea: Idea }`                           | Новая идея создана                 |
| `vote_updated`   | `{ ideaId: string, votesCount: number }`   | Обновление счётчика голосов идеи   |
| `vote_rejected`  | `{ code: string, message: string }`        | Отклонение голоса с кодом ошибки   |
| `left_session`   | `{ sessionId: string }`                    | Подтверждение выхода               |
| `stage_changed`  | `{ currentStage: string, stageDeadline: string }` | Изменение этапа сессии        |
| `error`          | `{ message: string, code: string }`        | Ошибка                             |

Access-токен передаётся в заголовке `Authorization: Bearer <token>` или в cookie.
Refresh-токен хранится в httpOnly-cookie.

### Идеи (`/ideas`)

Все эндпоинты требуют JWT аутентификации.

| Метод   | Путь                        | Описание                                      | Стадия сессии | Права доступа           |
|---------|-----------------------------|-----------------------------------------------|---------------|-------------------------|
| POST    | `/ideas`                    | Создание идеи                                 | DISCUSSION    | Любой участник сессии   |
| GET     | `/ideas?sessionId=`         | Список идей сессии                            | —             | Любой участник          |
| GET     | `/ideas/:id`                | Детали идеи с комментариями                  | —             | Любой участник          |
| PATCH   | `/ideas/:id`                | Обновление идеи (title, content)              | REFINEMENT    | Автор или организатор   |
| POST    | `/ideas/:id/select`         | Выбор идеи организатором                      | PERSONAL      | Только организатор      |
| POST    | `/ideas/:id/comments`       | Добавление комментария                       | —             | Любой участник          |
| POST    | `/ideas/from-chat`          | Структурирование идеи из чата через LLM       | —             | Любой участник          |

#### Валидация

| Поле        | Тип    | Ограничения            |
|-------------|--------|------------------------|
| `title`     | string | 1–200 символов         |
| `content`   | string | 1–5000 символов        |
| `text`      | string | 1–1000 символов (комментарий) |

#### Структурирование через LLM

Эндпоинт `/ideas/from-chat` принимает текст чата и возвращает структурированную идею `{ title, content }` без сохранения в БД. Клиент должен подтвердить публикацию отдельно через `POST /ideas`.

Таймаут LLM запроса: 5 секунд. При таймауте возвращается ошибка 504.

## Модель данных

### User
| Поле           | Тип      | Описание                    |
|----------------|----------|-----------------------------|
| id             | String   | Уникальный идентификатор (cuid) |
| email          | String   | Уникальный email            |
| passwordHash   | String   | Хешированный пароль         |
| createdAt      | DateTime | Дата создания               |

### Session
| Поход           | Тип        | Описание                           |
|-----------------|------------|------------------------------------|
| id              | String     | Уникальный идентификатор           |
| organizerId     | String     | ID организатора (ссылка на User)   |
| topic           | String     | Тема сессии                        |
| mode            | SessionMode | Режим: QUICK, TEAM, ASYNC, PERSONAL |
| config          | Json       | Настройки (voteLimit, finalistsCount, таймеры) |
| currentStage    | SessionStage | Текущий этап сессии               |
| stageDeadline   | DateTime?  | Дедлайн текущего этапа             |
| selectedIdeaId  | String?    | ID выбранной идеи                  |
| status          | SessionStatus | Статус: ACTIVE, COMPLETED, ARCHIVED |
| createdAt       | DateTime   | Дата создания                      |

### Idea
| Поле           | Тип        | Описание                    |
|----------------|------------|-----------------------------|
| id             | String     | Уникальный идентификатор    |
| sessionId      | String     | ID сессии                   |
| authorId       | String     | ID автора (ссылка на User)  |
| title          | String     | Заголовок идеи              |
| content        | String     | Описание идеи               |
| status         | IdeaStatus | DRAFT, DISCUSSION, FINALIST, SELECTED |
| createdAt      | DateTime   | Дата создания               |

### Vote
| Поле           | Тип      | Описание                    |
|----------------|----------|-----------------------------|
| id             | String   | Уникальный идентификатор    |
| ideaId         | String   | ID идеи                     |
| userId         | String   | ID пользователя             |
| createdAt      | DateTime | Дата голосования            |

Уникальность: каждая тройка `(sessionId, userId, ideaId)` — уникальна (один голос на пользователя за идею в сессии).

### SessionMember

| Поле           | Тип        | Описание                    |
|----------------|------------|-----------------------------|
| id             | String     | Уникальный идентификатор    |
| sessionId      | String     | ID сессии                   |
| userId         | String     | ID пользователя             |
| role           | MemberRole | ORGANIZER, PARTICIPANT      |
| joinedAt       | DateTime   | Дата присоединения          |

Уникальность: каждая пара `(sessionId, userId)` — уникальна.

### Comment
| Поле           | Тип      | Описание                    |
|----------------|----------|-----------------------------|
| id             | String   | Уникальный идентификатор    |
| ideaId         | String   | ID идеи                     |
| userId         | String   | ID автора комментария       |
| text           | String   | Текст комментария           |
| createdAt      | DateTime | Дата создания               |

## Система голосования

### Механизм

Голосование реализовано через сервис [`votingService`](server/src/services/votingService.ts:1) с полной валидацией и атомарными операциями. Каждый голос проходит через следующие проверки:

1. **Принадлежность идеи сессии** — идея должна принадлежать текущей сессии (`IDEA_NOT_FOUND`)
2. **Членство пользователя** — пользователь должен быть участником сессии (`NOT_A_MEMBER`)
3. **Этап сессии** — голосование доступно только на этапах `VOTING_ROUND_1` и `FINAL_VOTE` (`VOTING_NOT_ALLOWED`)
4. **Лимит голосов** — определяется через `session.config.voteLimit` (по умолчанию 3). На этапе `FINAL_VOTE` лимит равен 1 (`LIMIT_EXCEEDED`)
5. **Уникальность голоса** — повторное голосование за ту же идею запрещено (`ALREADY_VOTED`)
6. **Атомарное сохранение** — голос создаётся через `prisma.$transaction()` для гарантии целостности

### Этапы голосования

| Этап             | Лимит голосов | Описание                              |
|------------------|---------------|---------------------------------------|
| `VOTING_ROUND_1` | `config.voteLimit` (по умолч. 3) | Первый раунд голосования за идеи     |
| `FINAL_VOTE`     | 1             | Финальное голосование за финалистов   |

### WebSocket сообщения голосования

#### Клиент → Сервер

| Событие      | Payload               | Описание                   |
|--------------|-----------------------|----------------------------|
| `cast_vote`  | `{ ideaId: string }`  | Подать голос за идею       |

#### Сервер → Клиент

| Событие          | Payload                            | Описание                                     |
|------------------|------------------------------------|----------------------------------------------|
| `vote_updated`   | `{ ideaId: string, votesCount: number }` | Обновление счётчика голосов (broadcast всем в комнате) |
| `vote_rejected`  | `{ code: string, message: string }` | Отклонение голоса (только клиенту)            |

### Коды ошибок голосования

| Код                   | Описание                                          |
|-----------------------|---------------------------------------------------|
| `IDEA_NOT_FOUND`      | Идея не принадлежит текущей сессии                |
| `NOT_A_MEMBER`        | Пользователь не является участником сессии        |
| `VOTING_NOT_ALLOWED`  | Голосование недоступно на текущем этапе сессии    |
| `LIMIT_EXCEEDED`      | Превышен лимит голосов для текущего этапа         |
| `ALREADY_VOTED`       | Пользователь уже голосовал за эту идею            |

### Обработчик WebSocket

Обработчик [`handleVote()`](server/src/ws/handlers.ts:1) выполняет следующие действия:

1. Вызывает `votingService.castVote(userId, sessionId, ideaId)`
2. **При успехе**: отправляет `vote_updated` с обновлённым счётчиком голосов всем участникам комнаты (broadcast)
3. **При ошибке**: отправляет `vote_rejected` с кодом ошибки только клиенту, подалшему голос

### Типы сообщений

Определены в [`shared/types.ts`](shared/types.ts:1):

```typescript
// Исходящие сообщения
interface VoteUpdatedPayload {
  ideaId: string;
  votesCount: number;
}

interface VoteRejectedPayload {
  code: string;
  message: string;
}

// Входящие сообщения
interface CastVotePayload {
  ideaId: string;
}
```

## Управление этапами сессии (Stage Machine)

Сессия проходит через последовательные этапы: `DISCUSSION → VOTING_ROUND_1 → REFINEMENT → FINAL_VOTE → COMPLETED`.

Реализовано в сервисе [`stageMachine`](server/src/services/stageMachine.ts:1).

### Переход между этапами

**Ручной переход (организатор):**
```
POST /sessions/:id/advance
Body: { targetStage?: string }  // опционально, по умолчанию следующий этап
```

**Автоматический переход:** при истечении `stageDeadline` сервер автоматически переходит к следующему этапу (проверка каждые 30 секунд).

### Логика переходов

| Переход | Действие |
|---------|----------|
| DISCUSSION → VOTING_ROUND_1 | Установка deadline для голосования |
| VOTING_ROUND_1 → REFINEMENT | Топ-N идей по голосам получают статус `FINALIST` |
| REFINEMENT → FINAL_VOTE | Установка deadline для финального голосования |
| FINAL_VOTE → COMPLETED | Выбор победителя (финалист с макс. голосами), завершение сессии |

### WebSocket события

При каждом переходе отправляется событие `stage_changed`:
```json
{
  "type": "stage_changed",
  "currentStage": "VOTING_ROUND_1",
  "stageDeadline": "2024-01-01T12:00:00Z"
}
```

### Режим ASYNC

Для асинхронного режима используются абсолютные дедлайны из `config.perStageDeadlines` вместо относительных длительностей.

## Переменные окружения

**Важно:** Все переменные окружения должны быть определены в корневом `.env` файле проекта. Файл `server/.env` не используется.

| Переменная               | Описание                                  | Пример                              |
|--------------------------|-------------------------------------------|-------------------------------------|
| `DATABASE_URL`           | Строка подключения к PostgreSQL           | `postgresql://user:pass@localhost:5432/brain_storm` |
| `REDIS_URL`              | Строка подключения к Redis                | `redis://localhost:6379`            |
| `JWT_ACCESS_SECRET`      | Секрет для подписи access-токена          | `change-me-access`                  |
| `JWT_REFRESH_SECRET`     | Секрет для подписи refresh-токена         | `change-me-refresh`                 |
| `JWT_ACCESS_EXPIRES_IN`  | Срок действия access-токена               | `15m`                               |
| `JWT_REFRESH_EXPIRES_IN` | Срок действия refresh-токена              | `7d`                                |
| `SERVER_PORT`            | Порт сервера (бэкенд)                     | `3000`                              |
| `CLIENT_PORT`            | Порт клиента (фронтенд/Nginx)             | `80`                                |
| `NODE_ENV`               | Окружение (development / production)      | `development`                       |
| `POSTGRES_DB`            | Имя базы данных PostgreSQL                | `brain_storm`                       |
| `POSTGRES_USER`          | Пользователь PostgreSQL                   | `postgres`                          |
| `POSTGRES_PASSWORD`      | Пароль PostgreSQL                         | `postgres`                          |
| `POSTGRES_PORT_HOST`     | Порт PostgreSQL на хост-машине            | `5432`                              |
| `LLAMA_BASE_URL`         | URL OpenAI-совместимого API (Qwen)        | `http://localhost:8080/v1`          |
| `LLAMA_API_KEY`          | API ключ для LLM                          | `your-api-key`                      |
| `LLAMA_MODEL`            | Название модели (по умолчанию `qwen`)     | `qwen`                              |

> **Примечание:** Также поддерживаются переменные с префиксом `OPENAI_` (`OPENAI_BASE_URL`, `OPENAI_API_KEY`, `OPENAI_MODEL`).

### Настройка для Docker

При использовании Docker все переменные автоматически подставляются в:
- [`docker-compose.yml`](docker-compose.yml:1) — для контейнеров
- [`client/nginx.conf.template`](client/nginx.conf.template:1) — для Nginx (через envsubst)

Файл [`client/nginx.conf.template`](client/nginx.conf.template:1) содержит шаблон с переменными `${CLIENT_PORT}` и `${SERVER_PORT}`, которые заменяются при запуске контейнера.

## Миграция БД

После обновления примените миграцию:

```bash
cd server && npx prisma migrate dev --name add_idea_fields
```

## Фронтенд

Клиентское приложение на **React 18** + **TypeScript** + **Vite**, стилизация через **Tailwind CSS** с кастомной дизайн-системой.

### Структура клиента

```
client/
├── src/
│   ├── main.tsx                 # Точка входа React + роутинг
│   ├── index.css                # Tailwind CSS
│   ├── types.ts                 # Реэкспорт типов из shared/types.ts
│   ├── api/
│   │   ├── auth.ts              # API-клиент для аутентификации
│   │   └── sessions.ts          # API-клиент для сессий
│   ├── context/
│   │   └── AuthContext.tsx      # React Context для состояния авторизации
│   ├── components/
│   │   ├── ui/                  # Примитивы (Button, Card, Input, Badge, Avatar)
│   │   ├── sessions/            # Компоненты дашборда
│   │   │   └── SessionCard.tsx  # Карточка сессии
│   │   └── wizard/              # 4-шаговый визард создания сессии
│   │       ├── Step1TopicMode.tsx   # Тема и режим
│   │       ├── Step2Stages.tsx      # Длительность этапов
│   │       ├── Step3Voting.tsx      # Настройки голосования
│   │       └── Step4Invite.tsx      # Обзор и ссылка приглашения
│   └── pages/
│       ├── LandingPage.tsx      # Лендинг (страница /)
│       ├── AuthPage.tsx         # Страница авторизации (/auth)
│       ├── DashboardPage.tsx    # Дашборд организатора (/dashboard)
│       └── CreateSessionWizard.tsx # Визард создания сессии (/create-session)
├── vite.config.ts               # Настройка Vite + прокси API
├── tailwind.config.js           # Настройка Tailwind (семантические токены)
└── package.json
```

### Страницы

| Маршрут          | Название              | Описание                                                                 |
|------------------|-----------------------|--------------------------------------------------------------------------|
| `/`              | Лендинг               | Hero с заголовком, 3 карточки преимуществ, кнопка «Создать сессию»       |
| `/auth`          | Авторизация           | Табы Вход / Регистрация, валидация полей, cookie-based auth              |
| `/dashboard`     | Дашборд               | Фильтры-табы (Активные/Завершённые/Черновики), сетка SessionCard         |
| `/create-session`| Визард создания сессии| 4 шага с индикатором прогресса, автосохранением черновика в localStorage |

### Дашборд организатора

Дашборд ([`DashboardPage.tsx`](client/src/pages/DashboardPage.tsx:1)) содержит:

- **Фильтры-табы** — Активные / Завершённые / Черновики
- **Сетка карточек** ([`SessionCard.tsx`](client/src/components/sessions/SessionCard.tsx:1)):
  - Тема сессии, бейдж режима, статус
  - Для активных: текущий этап и количество онлайн-участников
  - Для завершённых: превью лучшей идеи с количеством голосов
  - Кнопки: Открыть, Скопировать ссылку, Дублировать
- **Пустое состояние** — иконка + текст + кнопка «Создать сессию»
- **Состояния UI**: loading (скелетоны), error (сообщение + «Повторить»), empty

### Визард создания сессии

4-шаговый визард ([`CreateSessionWizard.tsx`](client/src/pages/CreateSessionWizard.tsx:1)) с:

- **Индикатором прогресса** — пронумерованные шаги с соединительными линиями
- **Автосохранением черновика** в localStorage (debounce 500мс)
- **Восстановлением черновика** после перезагрузки страницы
- **Валидацией** на каждом шаге — кнопка «Далее» disabled пока шаг невалиден

| Шаг | Компонент | Описание |
|-----|-----------|----------|
| 1 | [`Step1TopicMode.tsx`](client/src/components/wizard/Step1TopicMode.tsx:1) | Тема (мин. 3 символа) и выбор режима (QUICK/TEAM/ASYNC/PERSONAL) |
| 2 | [`Step2Stages.tsx`](client/src/components/wizard/Step2Stages.tsx:1) | Длительность этапов; для ASYNC — дополнительные поля date/time |
| 3 | [`Step3Voting.tsx`](client/src/components/wizard/Step3Voting.tsx:1) | Лимит голосов, количество финалистов, предпросмотр сценария |
| 4 | [`Step4Invite.tsx`](client/src/components/wizard/Step4Invite.tsx:1) | Сводка настроек, ссылка для приглашения, кнопка создания |

### Запуск клиента

```bash
# 1. Установите зависимости
cd client && npm install

# 2. Запустите dev-сервер
npm run dev
```

Клиент будет доступен по адресу `http://localhost:5173`.

### Прокси API

Vite проксирует все запросы `/api/*` на сервер `http://localhost:3000`. Это позволяет обращаться к API без проблем с CORS при разработке.

В [`vite.config.ts`](client/vite.config.ts:1):
```typescript
server: {
  proxy: {
    '/api': {
      target: 'http://localhost:3000',
      changeOrigin: true,
    },
  },
}
```

## Аутентификация (клиент)

### cookie-based подход

- Access-токен хранится в **httpOnly-cookie**, недоступен из JavaScript
- Токены **не сохраняются в localStorage** — защита от XSS
- Сессия восстанавливается автоматически при загрузке страницы через `GET /auth/me`

### Эндпоинты аутентификации

| Метод   | Путь              | Описание                                  |
|---------|-------------------|-------------------------------------------|
| POST    | `/auth/register`  | Регистрация нового пользователя           |
| POST    | `/auth/login`     | Вход по email + пароль                    |
| GET     | `/auth/me`        | Получить данные текущего пользователя     |
| POST    | `/auth/logout`    | Выход (удаление refresh-токена)           |

### Поток аутентификации

1. **Регистрация / Вход** — пользователь заполняет форму на `/auth`, сервер возвращает токены в httpOnly-cookie
2. **Восстановление сессии** — при загрузке приложения `AuthContext` вызывает `GET /auth/me` для проверки валидности сессии
3. **Защищённые страницы** — `/dashboard` требует авторизации; неавторизованные пользователи перенаправляются на `/auth`
4. **Редирект после входа** — пользователь перенаправляется на `/dashboard` или на страницу из параметра `?redirect=...`
5. **Выход** — `POST /auth/logout` удаляет refresh-токен, клиент очищает локальное состояние

### AuthContext

Контекст [`AuthContext`](client/src/context/AuthContext.tsx:1) предоставляет:

- `user` — данные текущего пользователя (или `null`)
- `loading` — флаг загрузки при проверке сессии
- `login(email, password)` — вход
- `register(name, email, password)` — регистрация
- `logout()` — выход
- `checkAuth()` — проверка сессии через `GET /auth/me`

## Компоненты комнаты сессии

Страница комнаты сессии ([`SessionRoom.tsx`](client/src/pages/SessionRoom.tsx:1)) интегрирует набор специализированных компонентов для взаимодействия участников в реальном времени.

### RoomHeader

[`RoomHeader.tsx`](client/src/components/room/RoomHeader.tsx:1) — Sticky шапка комнаты сессии.

- **Название сессии** — отображает тему мозгового штурма
- **Индикатор этапа** — 5 шагов сессии (DISCUSSION → VOTING_ROUND_1 → REFINEMENT → FINAL_VOTE → COMPLETED) с подсветкой текущего
- **Таймер** — обратный отсчёт до конца этапа через хук [`useServerTimer`](client/src/hooks/useServerTimer.ts:1)
- **Аватары онлайн-пользователей** — группа аватаров с подсчётом участников
- **Кнопка «Поделиться»** — копирование ссылки-приглашения
- **Dropdown управления этапом** — доступен только организатору, позволяет вручную перейти к следующему этапу

### IdeaCard

[`IdeaCard.tsx`](client/src/components/room/IdeaCard.tsx:1) — Карточка идеи с полной информацией и интерактивным голосованием.

- **Заголовок и описание** — описание сворачивается при большой длине
- **Автор** — аватар и имя автора идеи
- **Счётчик голосов** — текущее количество голосов с иконкой
- **Группа аватаров проголосовавших** — визуальное представление участников голосования
- **Иконка комментариев** — отображение количества обсуждений
- **Кнопка голосования** — с адаптивным поведением: в этапе FINAL_VOTE отображается «Выбрать», в остальных этапах — стандартное голосование
- **Бейджи статусов** — FINALIST и SELECTED отображаются соответствующими бейджами
- **Оптимизация** — обёрнута в React.memo + useCallback для предотвращения лишних рендеров

### IdeaFeed

[`IdeaFeed.tsx`](client/src/components/room/IdeaFeed.tsx:1) — Сетка карточек идей с сортировкой.

- **Адаптивная сетка** — 2 колонки на десктопе, 1 на мобильных
- **Сортировка** — по голосам (по убыванию), по времени (новые сверху), мои идеи, финалисты
- **Пустое состояние** — информативное сообщение когда идей нет
- **Интеграция с IdeaCard** — рендерит карточки идей

### AddIdeaForm

[`AddIdeaForm.tsx`](client/src/components/room/AddIdeaForm.tsx:1) — Форма добавления новой идеи.

- **Свёрнутое/развёрнутое состояние** — компактный ввод заголовка, разворачивается для полного описания
- **Активна только в этапе DISCUSSION** — заблокирована в других этапах с пояснением
- **Публикация** — отправка через WebSocket, очистка формы после успеха
- **Тост уведомления** — уведомление об успешном добавлении идеи

### VotesPanel

[`VotesPanel.tsx`](client/src/components/room/VotesPanel.tsx:1) — Панель отображения оставшихся голосов пользователя.

- **Отображение лимита** — показывает "Осталось X из Y" с визуальным индикатором из точек
- **Индикатор исчерпания** — при отсутствии голосов панель становится серой с подсказкой
- **Синхронизация с сервером** — обновляется через WebSocket события `vote_updated` и `vote_rejected`
- **Откат при ошибке** — при получении `vote_rejected` счётчик голосов возвращается к предыдущему значению

### LeadersPanel

[`LeadersPanel.tsx`](client/src/components/room/LeadersPanel.tsx:1) — Панель топ-5 идей по количеству голосов.

- **Рейтинг с медалями** — первые три места отмечены 🥇🥈🥉
- **Интерактивная навигация** — клик на идею скроллит к соответствующей карточке с подсветкой
- **Динамическое обновление** — рейтинг автоматически пересчитывается при изменении голосов

### CommentsThread

[`CommentsThread.tsx`](client/src/components/room/CommentsThread.tsx:1) — Поток комментариев под каждой карточкой идеи.

- **Раскрывающийся/сворачиваемый блок** — компактное отображение с кнопкой раскрытия
- **Оптимистичное добавление** — комментарий мгновенно появляется в списке через `useOptimisticMutation`
- **Откат при ошибке** — при ошибке сервера комментарий удаляется из списка с тостом об ошибке
- **Отправка по Ctrl+Enter** — поддержка горячих клавиш для удобного ввода
- **API** — POST `/api/ideas/:id/comments` для добавления комментариев

## Архитектура实时更新

### Оптимистичные обновления

Клиент использует оптимистичное обновление UI для мгновенной обратной связи при голосовании:

1. **Мгновенное обновление** — при голосовании счётчик увеличивается локально до ответа сервера
2. **WebSocket подтверждение** — сервер отправляет `vote_updated` с актуальным счётчиком
3. **Откат при ошибке** — при получении `vote_rejected` счётчик возвращается к предыдущему значению с отображением ошибки

Реализовано в [`SessionRoom.tsx`](client/src/pages/SessionRoom.tsx:1) через состояние `pendingVotes` и обработчики WebSocket событий.

### SessionSocketContext

[`SessionSocketContext.tsx`](client/src/context/SessionSocketContext.tsx:1) — контекст управления WebSocket соединением с event emitter паттерном.

- **Event emitter** — методы `on()` и `emit()` для типизированных WebSocket событий
- **Подписка на события** — `vote_updated`, `vote_rejected`, `idea_created`, `stage_changed`, `online_users`
- **Автоматическое переподключение** — при потере соединения
- **Типизация** — строго типизированные payload для каждого события через интерфейсы из [`shared/types.ts`](shared/types.ts:1)

### Поток голосования

```
Клиент → cast_vote (WebSocket)
  ↓
Сервер → валидация (votingService.castVote)
  ↓
  ✓ Успех → vote_updated (broadcast всем в комнате)
  ✗ Ошибка → vote_rejected (только клиенту)
  ↓
Клиент → оптимистичное обновление / откат
```

### Хук useSessionSocket

[`useSessionSocket.ts`](client/src/hooks/useSessionSocket.ts:1) — хук для подписки на WebSocket события в компонентах.

- Присоединение к комнате сессии при монтировании
- Автоматический выход при размонтировании
- Обработка `session_state` для инициализации данных
- Передача обработчиков событий через props

## Новые компоненты

### Этапы сессии (StageContent)

Компонент [`StageContent`](client/src/components/room/StageContent.tsx:1) управляет контентом комнаты в зависимости от текущего этапа:

| Этап | Поведение |
|------|-----------|
| **DISCUSSION** | Добавление идей активно, голосование отключено |
| **VOTING_ROUND_1** | Голосование активно, добавление идей заблокировано |
| **REFINEMENT** | Только финалисты, inline-редактирование (автор/организатор) |
| **FINAL_VOTE** | Только финалисты, 1 голос на пользователя |
| **COMPLETED** | Редирект на экран результата |

### Inline-редактор идей (IdeaEditor)

Компонент [`IdeaEditor`](client/src/components/room/IdeaEditor.tsx:1) позволяет inline-редактировать title и content идеи:

- **Оптимистичное обновление** через PATCH /ideas/:id
- **Индикатор «{имя} редактирует…»** через presence
- **Горячие клавиши**: Cmd/Ctrl+Enter (сохранить), Esc (отмена)
- **Доступен** только автору и организатору на этапе REFINEMENT

### Экран результата сессии (SessionResult)

Страница [`SessionResult`](client/src/pages/SessionResult.tsx:1) отображает итоги завершённой сессии:

- **Крупная карточка победившей идеи**
- **Чек-лист «Первые шаги»** с inline-добавлением
- **Сводка**: участники, идеи, топ-3 с прогресс-барами
- **Копирование итога** в Markdown
- **Дублирование сессии**

### API дополнения

| Метод | Путь | Описание |
|-------|------|----------|
| PATCH | `/ideas/:id` | Обновление идеи (автор/организатор) |
| GET | `/ideas?sessionId=` | Включает вложенные голоса |
| GET | `/sessions/:id` | Детали сессии (идеи + голоса + участники) |

## CollectFromChat — структурирование идей из чата

Модалка [`CollectFromChatModal`](client/src/components/room/CollectFromChatModal.tsx:1) позволяет извлечь структурированные идеи из неструктурированного текста чата с помощью AI (LLM).

### Workflow (3 шага)

| Шаг | Описание |
|-----|----------|
| **1. Ввод текста** | Пользователь вставляет текст чата в текстовое поле (до 10 000 символов). Кнопка «Структурировать» отправляет запрос к LLM через `POST /ideas/from-chat`. |
| **2. Предпросмотр** | LLM возвращает массив черновиков идей `{ title, description }`. Пользователь может удалить лишние идеи (кнопка 🗑️) и нажать «Добавить все». |
| **3. Успех** | Все оставшиеся идеи создаются в сессии через `POST /ideas`. Модалка показывает сообщение об успешном добавлении с количеством созданных идей. |

### API

| Метод | Путь | Описание |
|-------|------|----------|
| POST | `/ideas/from-chat` | `{ chatText: string }` → `{ ideas: Array<{ title: string, description: string }> }` |

Таймаут LLM-запроса: 5 секунд. При таймауте возвращается ошибка 504.

### Доступность (a11y)

Проект следует рекомендациям WCAG 2.1 AA:

|Aspect|Реализация|
|-------|----------|
| **aria-live** | Динамические обновления (голоса, этапы, онлайн-пользователи) объявляются через `role="status"` и `aria-live="polite"` для скринридеров |
| **aria-label** | Все интерактивные элементы (кнопки, поля ввода) имеют описательные `aria-label` для контекста |
| **focus-visible** | Фокус-visible кольцо только при навигации с клавиатуры (не при клике мышью) через `:focus-visible` CSS-селектор |
| **Контраст** | Минимальное соотношение контраста ≥ 4.5:1 для текста, ≥ 3:1 для UI-элементов (проверено через DevTools) |
| **Клавиатурная навигация** | Все интерактивные элементы доступны через Tab/Shift+Tab, Enter/Space для активации, Esc для закрытия модалок |
| **Fullscreen sheet на мобильных** | Модалки и панели на мобильных устройствах (< 768px) отображаются как fullscreen bottom-sheet с возможностью свайпа вниз для закрытия |

### Новые компоненты

| Компонент | Файл | Описание |
|-----------|------|----------|
| **DeadlinesBlock** | [`DeadlinesBlock.tsx`](client/src/components/room/DeadlinesBlock.tsx:1) | Блок дедлайнов для ASYNC-режима: отображает абсолютные даты/время для каждого этапа с иконками статуса (⏳ ожидание, ✅ завершён, 🕐 текущий). При просрочке — предупреждение с жёлтым бейджем. |
| **NotesPanel** | [`NotesPanel.tsx`](client/src/components/room/NotesPanel.tsx:1) | Панель заметок для PERSONAL-режима: добавление/удаление заметок, сохранение в localStorage (ключ `storm-notes-{sessionId}`), иконка StickyNote. |
| **CollectFromChatModal** | [`CollectFromChatModal.tsx`](client/src/components/room/CollectFromChatModal.tsx:1) | 3-шаговая модалка для структурирования идей из текста чата с помощью AI. Поддерживает удаление черновиков, клавиатурную навигацию (TrapFocus), aria-label. |

## Changelog

### 2026-11-30 — Исправление даты начала ASYNC сессии

**Проблема:** При создании асинхронной сессии в блоке "Начало сессии" отображалась неверная дата (29.11.2026 13:45 вместо текущей даты и времени).

**Причина:** Поля `startDate` и `startTime` отправлялись на бэкенд, но игнорировались. Бэкенд ожидал `perStageDeadlines` внутри `config`, но фронтенд не формировал это поле.

**Решение:**

- Добавлена функция `computePerStageDeadlines()` во фронтенде для вычисления абсолютных дедлайнов этапов
- При создании ASYNC сессии дедлайны автоматически вычисляются на основе даты/времени начала и длительностей этапов
- Дедлайны передаются в `config.perStageDeadlines`
- Бэкенд валидирует и корректно обрабатывает эту структуру

**Изменённые файлы:**

- [`shared/types.ts`](shared/types.ts) — обновлён интерфейс `SessionConfig`
- [`client/src/pages/CreateSessionWizard.tsx`](client/src/pages/CreateSessionWizard.tsx) — добавлена логика вычисления дедлайнов
- [`client/src/api/sessions.ts`](client/src/api/sessions.ts) — удалены неиспользуемые поля из payload
- [`server/src/routes/sessions.ts`](server/src/routes/sessions.ts) — добавлена валидация `perStageDeadlines`
- [`server/src/services/sessionService.ts`](server/src/services/sessionService.ts) — синхронизация типов
