# План диагностики и решения ошибки аутентификации PostgreSQL

## Проблема
Ошибка: `password authentication failed for user "postgres"` с использованием `scram-sha-256` аутентификации.

## Анализ конфигурации

### docker-compose.yml
- PostgreSQL использует переменные окружения: `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB`
- Значения по умолчанию: пользователь `postgres`, пароль `postgres`, БД `brain_storm`
- DATABASE_URL формируется автоматически из этих переменных

### .env.example
- Рекомендуется использовать `POSTGRES_USER=brain_storm_user` (не `postgres`)
- Пользователь `postgres` — это системный административный пользователь PostgreSQL

## Возможные причины

### 1. Несоответствие имени пользователя
**Симптом**: Ошибка указывает на пользователя `postgres`, но в `.env` должно быть `brain_storm_user`

**Диагностика**:
```bash
# Проверить содержимое .env на сервере
cat .env | grep POSTGRES

# Проверить какие пользователи существуют в БД
docker exec -it brain-storm-db psql -U postgres -c "\du"
```

### 2. Parоль не применен после изменения .env
**Проблема**: Переменные `POSTGRES_USER` и `POSTGRES_PASSWORD` работают только при **первой инициализации** volume. Если volume `pgdata` уже существовал, изменения в `.env` не подействуют.

**Диагностика**:
```bash
# Проверить дату создания volume
docker volume inspect brain-storm_pgdata

# Проверить логи контейнера БД на предмет инициализации
docker logs brain-storm-db | head -50
```

### 3. Parоль был изменен в БД вручную
**Проблема**: Кто-то мог изменить пароль пользователя `postgres` напрямую в БД, и он теперь не совпадает с `.env`.

**Диагностика**:
```bash
# Попробовать подключиться с паролем из .env
docker exec -it brain-storm-db psql -U postgres -d brain_storm

# Если не получается — пароль изменен в БД
```

## План решения

### Шаг 1: Диагностика текущего состояния
```bash
# 1.1. Проверить переменные окружения на сервере
echo "POSTGRES_USER=$POSTGRES_USER"
echo "POSTGRES_PASSWORD=$POSTGRES_PASSWORD"
echo "POSTGRES_DB=$POSTGRES_DB"

# 1.2. Проверить логи контейнера БД
docker logs brain-storm-db --tail 100

# 1.3. Проверить какие пользователи существуют
docker exec -it brain-storm-db psql -U postgres -c "\du"
```

### Шаг 2: Варианты решения (выбрать один)

#### Вариант A: Если нужно сохранить данные (рекомендуется)
```bash
# 2.1. Зайти в контейнер БД от имени postgres (без пароля через локальный сокет)
docker exec -it brain-storm-db psql -U postgres

# 2.2. Сбросить пароль пользователя postgres
ALTER USER postgres PASSWORD 'ваш_новый_пароль';

# 2.3. Выйти
\q

# 2.4. Обновить .env на сервере
POSTGRES_PASSWORD=ваш_новый_пароль

# 2.5. Перезапустить контейнеры
docker compose down
docker compose up -d
```

#### Вариант B: Если данные не нужны (чистая установка)
```bash
# 2.1. Остановить и удалить контейнеры с volumes
docker compose down -v

# 2.2. Убедиться что .env содержит правильные значения
cat .env

# 2.3. Запустить заново
docker compose up -d
```

#### Вариант C: Использовать другого пользователя (если был создан brain_storm_user)
```bash
# 2.1. Проверить существует ли пользователь
docker exec -it brain-storm-db psql -U postgres -c "\du" | grep brain_storm

# 2.2. Если существует — обновить .env
POSTGRES_USER=brain_storm_user
POSTGRES_PASSWORD=правильный_пароль

# 2.3. Перезапустить
docker compose restart server
```

### Шаг 3: Проверка после решения
```bash
# 3.1. Проверить статус контейнеров
docker compose ps

# 3.2. Проверить логи сервера
docker logs brain-storm-server --tail 50

# 3.3. Проверить health endpoint
curl http://localhost:3000/api/health

# 3.4. Попробовать подключиться к БД
docker exec -it brain-storm-db psql -U postgres -d brain_storm -c "SELECT version();"
```

## Рекомендации на будущее

1. **Не использовать пользователя `postgres`** для приложения — он зарезервирован для администрирования
2. **Хранить `.env` в безопасном месте** и не коммитить в git
3. **Документировать изменения** в `.env` — если Changed пароль или пользователя, нужно обновлять и БД
4. **Использовать секреты** (Docker secrets, Kubernetes secrets) вместо `.env` для продакшена

## Mermaid диаграмма процесса диагностики

```mermaid
graph TD
    A[Ошибка аутентификации] --> B{Проверить .env}
    B -->|POSTGRES_USER != postgres| C[Проблема в .env]
    B -->|POSTGRES_USER = postgres| D{Проверить volume pgdata}
    
    C --> E[Изменить .env на правильного пользователя]
    E --> F[Перезапустить контейнеры]
    
    D -->|Volume новый| G[Пароль из .env не применен]
    D -->|Volume существует| H{Parоль изменен в БД?}
    
    G --> I[Сбросить пароль через ALTER USER]
    H -->|Да| I
    H -->|Нет| J[Проверить pg_hba.conf]
    
    I --> K[Перезапустить контейнеры]
    F --> K
    K --> L[Проверить подключение]
    L -->|Успех| M[Готово]
    L -->|Ошибка| N[Проверить pg_hba.conf и логи]