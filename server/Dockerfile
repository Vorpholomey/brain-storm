# ============================================
# Stage 1: Build
# ============================================
FROM node:20-alpine AS builder

WORKDIR /app

# Копируем файлы зависимостей сначала (для кэширования Docker)
COPY package.json package-lock.json ./

# Устанавливаем все зависимости (включая devDependencies для сборки)
RUN npm ci

# Копируем Prisma schema и TypeScript конфиг
COPY prisma/ ./prisma/
COPY tsconfig.json ./

# Генерируем Prisma client
RUN npx prisma generate

# Копируем исходный код
COPY src/ ./src/

# Собираем TypeScript в JavaScript
RUN npm run build

# ============================================
# Stage 2: Production
# ============================================
FROM node:20-alpine AS production

WORKDIR /app

# Устанавливаем tzdata для корректной работы с часами
RUN apk add --no-cache tzdata

# Копируем только production зависимости
COPY package.json package-lock.json ./
RUN npm ci --omit=dev

# Копируем скомпилированный код из этапа сборки
COPY --from=builder /app/dist ./dist

# Копируем Prisma schema и сгенерированный client (нужен для migrations и runtime)
COPY --from=builder /app/prisma ./prisma
COPY --from=builder /app/node_modules/.prisma ./node_modules/.prisma

# Создаём пользователя без прав root для безопасности
RUN addgroup -g 1001 -S nodejs && \
    adduser -S nodejs -u 1001

USER nodejs

# Порт приложения
EXPOSE 3000

ENV NODE_ENV=production

# Запускаем миграции БД и затем приложение
CMD ["sh", "-c", "npx prisma migrate deploy && node dist/index.js"]
