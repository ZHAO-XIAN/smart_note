# 🚀 部署檢查清單

## 📋 部署前準備

### ✅ 環境設定
- [ ] 複製 `.env.example` 為 `.env` 並配置所有必要參數
- [ ] 設定生產環境的 `SECRET_KEY`
- [ ] 配置 AI API 金鑰 (至少一個)
- [ ] 設定資料庫連接參數
- [ ] 檢查 CORS 設定

### ✅ 安全性檢查
- [ ] 更改所有預設密碼
- [ ] 啟用 HTTPS (生產環境)
- [ ] 設定防火牆規則
- [ ] 配置反向代理 (Nginx)
- [ ] 檢查敏感資訊是否正確隱藏

### ✅ 系統需求
- [ ] Docker 20.10+ 已安裝
- [ ] Docker Compose v2+ 已安裝
- [ ] 足夠的磁盤空間 (建議 10GB+)
- [ ] 足夠的記憶體 (建議 4GB+)

## 🔧 部署步驟

### 1. 克隆專案
```bash
git clone <your-repository>
cd pracitce_final_project
```

### 2. 環境配置
```bash
# 後端環境配置
cp text_interpreter/.env.example text_interpreter/.env
nano text_interpreter/.env

# 前端環境配置
cp smart_note/.env.example smart_note/.env
nano smart_note/.env
```

### 3. 構建和啟動
```bash
# 構建所有服務
docker-compose build

# 啟動服務 (背景執行)
docker-compose up -d

# 檢查服務狀態
docker-compose ps
```

### 4. 健康檢查
```bash
# 檢查各服務健康狀態
curl http://localhost:8000/health
curl http://localhost:3000
curl http://localhost:5679

# 檢查資料庫連接
docker-compose exec backend python -c "from database.connection import test_connection; test_connection()"
```

## 🔍 部署後驗證

### ✅ 功能測試
- [ ] 用戶註冊/登入正常
- [ ] OCR 文字識別功能
- [ ] AI 翻譯功能
- [ ] 單字收藏功能
- [ ] 單字本管理
- [ ] 學習歷史記錄
- [ ] 資料庫讀寫正常

### ✅ 服務檢查
- [ ] 前端應用正常載入 (http://localhost:3000)
- [ ] 後端 API 正常回應 (http://localhost:8000/docs)
- [ ] 資料庫連接正常 (port 3307)
- [ ] N8N 工作流正常 (http://localhost:5679)

### ✅ 日誌檢查
```bash
# 檢查各服務日誌
docker-compose logs frontend
docker-compose logs backend  
docker-compose logs database
docker-compose logs n8n
```

## 🛠️ 常見問題排除

### 資料庫連接問題
```bash
# 檢查資料庫是否正常啟動
docker-compose logs database

# 重啟資料庫服務
docker-compose restart database

# 手動連接測試
docker-compose exec database mysql -u user -puser123 -e "SHOW DATABASES;"
```

### API 服務無法啟動
```bash
# 檢查後端日誌
docker-compose logs backend

# 檢查環境變數
docker-compose exec backend env | grep -E "(DATABASE|SECRET|API)"

# 重新構建後端
docker-compose build backend
docker-compose up -d backend
```

### 前端無法連接後端
```bash
# 檢查前端環境配置
docker-compose exec frontend env | grep VITE

# 檢查網路連接
docker-compose exec frontend curl http://backend:8000/health
```

## 📊 監控設定

### 日誌管理
```bash
# 設定日誌輪轉
echo "services:
  backend:
    logging:
      driver: json-file
      options:
        max-size: 10m
        max-file: 3" >> docker-compose.override.yml
```

### 備份策略
```bash
# 資料庫備份
docker-compose exec database mysqldump -u user -puser123 text_interpreter_db > backup_$(date +%Y%m%d).sql

# 自動化備份腳本
#!/bin/bash
DATE=$(date +%Y%m%d_%H%M%S)
docker-compose exec database mysqldump -u user -puser123 text_interpreter_db > "backup_${DATE}.sql"
gzip "backup_${DATE}.sql"
```

## 🔄 更新流程

### 應用程式更新
```bash
# 1. 備份資料
docker-compose exec database mysqldump -u user -puser123 text_interpreter_db > backup_before_update.sql

# 2. 拉取最新代碼
git pull origin main

# 3. 重新構建
docker-compose build

# 4. 停止服務
docker-compose down

# 5. 重新啟動
docker-compose up -d

# 6. 驗證功能
curl http://localhost:8000/health
```

### 資料庫遷移
```bash
# 執行資料庫遷移
docker-compose exec backend alembic upgrade head
```

## 🔐 生產環境額外配置

### SSL 憑證設定
```nginx
# Nginx 配置範例
server {
    listen 443 ssl;
    server_name your-domain.com;
    
    ssl_certificate /path/to/cert.pem;
    ssl_certificate_key /path/to/key.pem;
    
    location / {
        proxy_pass http://localhost:3000;
    }
    
    location /api {
        proxy_pass http://localhost:8000;
    }
}
```

### 環境變數安全
```bash
# 使用 Docker secrets (Docker Swarm)
echo "your-secret-key" | docker secret create secret_key -

# 或使用外部配置管理
export SECRET_KEY=$(vault kv get -field=secret_key secret/myapp)
```

## 📞 緊急聯絡

如果部署過程中遇到問題：

1. **檢查日誌**: `docker-compose logs -f`
2. **查看服務狀態**: `docker-compose ps`
3. **重啟服務**: `docker-compose restart <service_name>`
4. **完全重置**: `docker-compose down -v && docker-compose up -d`

---

**部署成功指標**: 所有服務正常運行，功能測試通過，日誌無錯誤信息。
