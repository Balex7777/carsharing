# ========= 1. Build stage =========
FROM node:20-alpine AS builder

WORKDIR /app

COPY package.json package-lock.json* ./
RUN npm install

COPY . .

RUN npm run build


# ========= 2. Production stage =========
FROM nginx:stable-alpine

# Удаляем дефолтную конфигурацию nginx
RUN rm -rf /usr/share/nginx/html/*

# Копируем сборку фронта
COPY --from=builder /app/dist /usr/share/nginx/html

# Копируем кастомный конфиг nginx (ниже дам)
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
