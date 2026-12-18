# ============================================
# Stage 1: Build with Vite
# ============================================
FROM node:20-alpine AS builder

WORKDIR /app

# Копируем файлы зависимостей клиента
COPY client/package.json client/package-lock.json ./

# Устанавливаем все зависимости
RUN npm ci

# Копируем shared types (необходимы для TypeScript)
COPY shared/ ../shared/

# Копируем конфигурационные файлы и исходный код клиента
COPY client/index.html ./
COPY client/vite.config.ts ./
COPY client/tsconfig.json ./
COPY client/tsconfig.node.json ./
COPY client/tailwind.config.js ./
COPY client/postcss.config.js ./
COPY client/components.json ./
COPY client/src/ ./src/

# Собираем проект (tsc --noEmit + vite build)
RUN npm run build

# ============================================
# Stage 2: Serve with Nginx
# ============================================
FROM nginx:alpine AS production

# Удаляем дефолтный конфиг Nginx
RUN rm /etc/nginx/conf.d/default.conf

# Копируем шаблон конфига Nginx
COPY client/nginx.conf.template /etc/nginx/templates/default.conf.template

# Копируем собранные статические файлы из этапа builder
# Vite по умолчанию выводит в dist/
COPY --from=builder /app/dist /usr/share/nginx/html

# Экспонируем порт
EXPOSE ${CLIENT_PORT:-80}

# Запускаем Nginx с подстановкой переменных окружения через envsubst
CMD ["/bin/sh", "-c", "envsubst '${CLIENT_PORT} ${SERVER_PORT}' < /etc/nginx/templates/default.conf.template > /etc/nginx/conf.d/default.conf && nginx -g 'daemon off;'"]
