# 1) Siteyi derle
FROM node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
ARG SITE_URL=https://example.com
ENV SITE_URL=$SITE_URL
RUN npm run build

# 2) Statik dosyaları nginx ile sun (~25 MB imaj)
FROM nginx:1.29-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
