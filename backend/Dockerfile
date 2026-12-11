# ---- build ----
FROM node:22-alpine AS builder

WORKDIR /app

# Копируем корневые файлы монорепы
COPY package.json package-lock.json ./
COPY backend/package.json ./backend/
COPY frontend/package.json ./frontend/

RUN npm ci

COPY backend ./backend

WORKDIR /app/backend
RUN npm run build

# ---- production ----
FROM node:22-alpine AS production

WORKDIR /app

ENV NODE_ENV=production

# Только production-зависимости backend (+ корневые, которые он использует)
COPY package.json package-lock.json ./
COPY backend/package.json ./backend/
COPY frontend/package.json ./frontend/

RUN npm ci --omit=dev --workspace=backend --include-workspace-root \
    && npm cache clean --force

COPY --from=builder /app/backend/dist ./backend/dist
COPY backend/nest-cli.json ./backend/

# storage (создаём директорию)
RUN mkdir -p /app/backend/storage/schedules

WORKDIR /app/backend

# Миграции применяются только при запуске; без baseline для новых баз
CMD ["sh", "-c", "npm run migration:run:prod && node dist/main.js"]