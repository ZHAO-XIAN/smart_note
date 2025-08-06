# 多階段構建 - 構建階段
FROM node:18-alpine as build

WORKDIR /app

# 複製 package files
COPY package*.json ./
RUN npm ci

# 複製源碼並構建
COPY . .
RUN npm run build

# 生產階段 - 使用 Nginx
FROM nginx:alpine

# 複製構建結果到 Nginx
COPY --from=build /app/dist /usr/share/nginx/html

# 複製 Nginx 配置
COPY nginx.conf /etc/nginx/conf.d/default.conf

# 暴露端口
EXPOSE 3000

# 健康檢查
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
    CMD wget --no-verbose --tries=1 --spider http://localhost:3000 || exit 1

# 啟動 Nginx
CMD ["nginx", "-g", "daemon off;"]
