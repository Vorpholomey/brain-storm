# Отчёт по отладке: Brain Storm

## 1. КРИТИЧЕСКАЯ ОШИБКА: `Cannot read properties of undefined (reading 'split')` — IdeaCard.tsx:61

### Корневая причина

В [`IdeaCard.tsx`](client/src/components/room/IdeaCard.tsx:61) выполняется:

```ts
const lineCount = idea.content.split('\n').filter(Boolean).length;
```

`idea.content` может быть `undefined` в следующих сценариях:

1. **Идея прилетает через WebSocket без поля `content`**. В [`handlers.ts`](server/src/ws/handlers.ts:200-208) `broadcastIdea` всегда включает `content`, НО:
   - При начальном загрузке через `loadSessionState()` (строка 58-72) `content` также передаётся.
   - **Однако**, если идея была создана через REST API (POST `/api/ideas`), а затем клиент обновляет страницу и получает данные через WebSocket `session_state`, то `content` может быть потерян, если сервер возвращает идею без этого поля.

2. **Данные из REST API `/api/ideas`**. При создании идеи через REST (строка 127-138 в [`ideas.ts`](server/src/routes/ideas.ts:127-138)), ответ включает `content`. Но если Prisma-модель или какой-то другой эндпоинт возвращает идею без `content`, то на клиенте `idea.content` будет `undefined`.

3. **Несинхронизированные типы**. В [`shared/types.ts`](shared/types.ts:44-54) `Idea.content` определён как `string` (не `string | undefined`), что означает TypeScript не предупредит о возможности undefined. Но на практике данные из разных источников (WS, REST, Prisma) могут иметь разные формы.

**Наиболее вероятная причина:** при получении `session_state` через WebSocket, `idea.content` приходит корректно. Но при оптимистичных обновлениях или при ручном создании объекта Idea на клиенте, `content` может быть пропущен.

### Решение

Добавь защиту от undefined в [`IdeaCard.tsx`](client/src/components/room/IdeaCard.tsx:61):

```ts
const lineCount = (idea.content ?? '').split('\n').filter(Boolean).length;
```

А также на строке 105:
```ts
{idea.content ?? ''}
```

---

## 2. ИДЕЯ НЕ ПОЯВЛЯЕТСЯ ПОСЛЕ ПУБЛИКАЦИИ

### Корневая причина

В [`SessionRoom.tsx`](client/src/pages/SessionRoom.tsx:205-235) `handlePublishIdea`:

```ts
const handlePublishIdea = useCallback(
  async (title: string, content: string) => {
    await ideaMutation.execute(
      async () => {
        const resp = await fetch('/api/ideas', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({ sessionId, title, content }),
        });
        if (!resp.ok) { ... }
      },
      { onError: ... },
    );
    showToast('Идея добавлена!', 'success');
  },
  [sessionId, ideaMutation],
);
```

**Проблема:** После успешного создания идеи через REST API, клиент **не обновляет локальный список идей**. Ожидается, что WebSocket-событие `idea_created` придёт с сервера и обновит `sessionState.ideas` в [`SessionSocketContext.tsx`](client/src/context/SessionSocketContext.tsx:196-204).

Но REST-эндпоинт POST `/api/ideas` (в [`ideas.ts`](server/src/routes/ideas.ts:62-140)) **НЕ отправляет WebSocket-событие `idea_created`**! Он только создаёт идею в БД и возвращает ответ HTTP.

Сравни с WebSocket handler [`handleCreateIdea()`](server/src/ws/handlers.ts:169-219), который после создания идеи делает `broadcastToRoom(..., { type: 'idea_created', ... })`.

**Результат:** Идея создаётся в БД, но ни один клиент (включая создателя) не получает уведомления через WebSocket, поэтому UI не обновляется.

### Решение

В [`server/src/routes/ideas.ts`](server/src/routes/ideas.ts:115-139) после создания идеи добавь broadcast через WebSocket:

```ts
// После создания идеи, отправь событие всем в комнате
import { broadcastToRoom } from '@/ws/rooms';

const idea = await createIdea(sessionId, userId, title, content);

//.Broadcast new idea to all connected clients in the session
broadcastToRoom(sessionId, {
  type: 'idea_created',
  payload: {
    idea: {
      id: idea.id,
      title: idea.title,
      content: idea.content,
      status: idea.status,
      authorId: idea.authorId,
      author: idea.author,
      createdAt: idea.createdAt.toISOString(),
      votes: [],
    },
  },
});
```

---

## 3. WEBSOCKET CONNECTION FAILED

### Корневая причина

**Причина А: Аутентификация WebSocket.**

В [`server/src/ws/socket.ts`](server/src/ws/socket.ts:27-53) сервер извлекает токен:
1. Из query параметра `?token=xxx`
2. Из cookie `access_token`

Но в [`SessionSocketContext.tsx`](client/src/context/SessionSocketContext.tsx:244) клиент подключается:
```ts
const ws = new WebSocket(wsUrl());
```

Где `wsUrl()` (строка 76-79):
```ts
function wsUrl(): string {
  const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
  return `${protocol}//${window.location.host}/ws`;
}
```

**Токен НЕ передаётся в URL WebSocket.** Сервер полагается на cookie `access_token`. Если cookie не установлен или не отправляется с WebSocket-запросом (например, из-за настроек домена/ports), то `socket.userId` будет `undefined`.

При `join_session` в [`handlers.ts`](server/src/ws/handlers.ts:94-97):
```ts
if (!socket.userId) {
  sendError(socket, 'Authentication required', 'UNAUTHORIZED');
  return;
}
```

**Соединение устанавливается, но `join_session` отклоняется.** Клиент не получает `session_state` и не видит данных.

**Причина Б: Разные порты клиента и сервера.**

Если клиент Vite работает на порту 5173, а сервер на 3000, и прокси не настроен для WebSocket, то подключение `ws://localhost:5173/ws` не дойдёт до сервера.

Проверь [`vite.config.ts`](client/vite.config.ts) на наличие WebSocket proxy:
```ts
server: {
  proxy: {
    '/ws': {
      target: 'http://localhost:3000',
      ws: true,  // <-- это КРИТИЧНО для WebSocket
      changeOrigin: true,
    },
  }
}
```

**Причина В: Cookie не отправляется с WebSocket.**

WebSocket не отправляет cookie автоматически, если они не настроены правильно. Cookie должен быть `SameSite=Lax` или `None` и корректно установлен на домен/порт.

### Решение (ПОДТВЕРЖДЕНО анализом vite.config.ts)

**1. Vite proxy НЕ настроен для `/ws`** (ПОДТВЕРЖДЕНО в [`vite.config.ts`](client/vite.config.ts:13-23)):

Текущая конфигурация:
```ts
proxy: {
  '/api': { target: 'http://localhost:3000', ... },
  '/socket.io': { target: 'http://localhost:3000', ... },  // <-- socket.io, а не WebSocket!
},
```

**Проблема:** Прокси настроен для `/socket.io` (Socket.IO протокол), но приложение использует нативный WebSocket на пути `/ws`. Прокси для `/ws` **отсутствует**, и нет `ws: true`.

**Исправление** в [`vite.config.ts`](client/vite.config.ts:19-22):
```ts
'/ws': {
  target: 'http://localhost:3000',
  ws: true,          // <-- КРИТИЧНО для WebSocket
  changeOrigin: true,
},
```

**2. WebSocket не получает токен.** В [`SessionSocketContext.tsx`](client/src/context/SessionSocketContext.tsx:244):
```ts
const ws = new WebSocket(wsUrl());  // без токена!
```

Надёжнее — передавать токен через query. Измени `wsUrl()` в [`SessionSocketContext.tsx`](client/src/context/SessionSocketContext.tsx:76-79):
```ts
function wsUrl(): string {
  const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
  const token = document.cookie
    .split('; ')
    .find(row => row.startsWith('access_token='))
    ?.split('=')[1];
  const tokenParam = token ? `?token=${encodeURIComponent(token)}` : '';
  return `${protocol}//${window.location.host}/ws${tokenParam}`;
}
```

---

## 4. WARNING: Each child in a list should have a unique "key" prop

### IdeaFeed.tsx — ПРОБЛЕМЫ НЕ НАЙДЕНО

В [`IdeaFeed.tsx`](client/src/components/room/IdeaFeed.tsx:127) key корректно установлен:
```tsx
<IdeaCard key={idea.id} ... />
```

### LeadersPanel.tsx — ПРОБЛЕМЫ НЕ НАЙДЕНО

В [`LeadersPanel.tsx`](client/src/components/room/LeadersPanel.tsx:79) key корректно установлен:
```tsx
<li key={idea.id}>
```

### SessionRoom.tsx — ПРОБЛЕМЫ НЕ НАЙДЕНО

В [`SessionRoom.tsx`](client/src/pages/SessionRoom.tsx:536) key для участников:
```tsx
<li key={m.id} ...>
```

### stageContent.tsx — ПРОБЛЕМЫ НЕ НАЙДЕНО

В [`StageContent.tsx`](client/src/components/room/StageContent.tsx:186,197) key установлен:
```tsx
<IdeaEditor key={idea.id} ... />
<div key={idea.id} ...>
```

**Вывод:** Key props корректно установлены во всех проверенных компонентах. Если предупреждение всё ещё появляется, оно может идти из:
1. **Внутренних компонентов UI** (Avatar, Badge и т.д.) — проверь [`Avatar.tsx`](client/src/components/ui/Avatar.tsx), [`Badge.tsx`](client/src/components/ui/Badge.tsx).
2. **CommentsThread** — проверь компонент комментариев.

---

## 5. ДОПОЛНИТЕЛЬНЫЕ ПРОБЛЕМЫ

### 5.1. `cast_vote` vs `vote` — несоответствие имён WebSocket событий

В [`SessionRoom.tsx`](client/src/pages/SessionRoom.tsx:175):
```ts
send('cast_vote', { ideaId });
```

Но в серверном обработчике [`socket.ts`](server/src/ws/socket.ts:65-85) обрабатывается только `'vote'`:
```ts
case 'vote':
  await handleVote(ws, message.payload ?? {});
  break;
```

**Результат:** Голоса через WebSocket не работают — сообщение `cast_vote` возвращается как "Unknown message type".

### 5.2. `stage_changed` не обрабатывается на сервере

В [`SessionRoom.tsx`](client/src/pages/SessionRoom.tsx:247):
```ts
send('stage_changed', { currentStage: newStage });
```

Но сервер не имеет handler для `'stage_changed'` — только `'join_session'`, `'leave_session'`, `'create_idea'`, `'vote'`.

### 5.3. WebSocket не передаёт токен при подключении

Как описано в п.3, [`SessionSocketContext.tsx`](client/src/context/SessionSocketContext.tsx:244) не передаёт токен.

---

## РЕЗЮМЕ: ПРИОРИТЕТЫ ИСПРАВЛЕНИЯ

| # | Проблема | Файл | Строка | Приоритет | Статус |
|---|----------|------|--------|-----------|--------|
| 1 | `idea.content` может быть undefined | [`IdeaCard.tsx`](client/src/components/room/IdeaCard.tsx:61) | 61 | **КРИТИЧЕСКИЙ** (crash) | Подтверждено |
| 2 | REST POST `/api/ideas` не отправляет WS broadcast | [`server/src/routes/ideas.ts`](server/src/routes/ideas.ts:123) | ~123 | **КРИТИЧЕСКИЙ** (идея не появляется) | Подтверждено |
| 3 | Vite proxy не настроен для `/ws` (только `/socket.io`) | [`vite.config.ts`](client/vite.config.ts:19) | 19 | **КРИТИЧЕСКИЙ** (WS не подключается) | **ПОДТВЕРЖДЕНО** |
| 4 | WebSocket не получает токен (auth failure) | [`SessionSocketContext.tsx`](client/src/context/SessionSocketContext.tsx:244) | 244 | **ВЫСОКИЙ** (WS не аутентифицирован) | Подтверждено |
| 5 | `cast_vote` не обрабатывается сервером (ожидается `vote`) | [`server/src/ws/socket.ts`](server/src/ws/socket.ts:75) | 75 | **ВЫСОКИЙ** (голоса не работают) | Подтверждено |
| 6 | `stage_changed` не обрабатывается сервером | [`server/src/ws/socket.ts`](server/src/ws/socket.ts:65) | 65 | **СРЕДНИЙ** | Подтверждено |
| 7 | Key props — предупреждение может идти из CommentsThread | [`CommentsThread.tsx`](client/src/components/room/CommentsThread.tsx) | - | **НИЗКИЙ** | Требует проверки |

### Рекомендованный порядок исправления

1. **Исправь Vite proxy** — добавь `/ws` с `ws: true` в [`vite.config.ts`](client/vite.config.ts)
2. **Добавь токен в WebSocket URL** — измени `wsUrl()` в [`SessionSocketContext.tsx`](client/src/context/SessionSocketContext.tsx:76)
3. **Защити `idea.content` от undefined** — добавь `?? ''` в [`IdeaCard.tsx`](client/src/components/room/IdeaCard.tsx:61)
4. **Добавь WS broadcast в REST endpoint** — в [`server/src/routes/ideas.ts`](server/src/routes/ideas.ts:123)
5. **Добавь handler `cast_vote`** в [`server/src/ws/socket.ts`](server/src/ws/socket.ts:75)
6. **Добавь handler `stage_changed`** в [`server/src/ws/socket.ts`](server/src/ws/socket.ts:65)
