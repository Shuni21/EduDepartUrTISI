# ---- build ----
FROM node:22-alpine AS builder

WORKDIR /app

ARG VITE_USE_PROXY=true
ARG VITE_API_URL=

ENV VITE_USE_PROXY=$VITE_USE_PROXY
ENV VITE_API_URL=$VITE_API_URL

COPY package.json package-lock.json ./
COPY frontend/package.json ./frontend/
COPY backend/package.json ./backend/

RUN npm ci --workspace=frontend

COPY frontend ./frontend

WORKDIR /app/frontend
RUN npm run build

# ---- production (nginx) ----
FROM nginx:1.27-alpine

COPY frontend/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=builder /app/frontend/dist /usr/share/nginx/html

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]