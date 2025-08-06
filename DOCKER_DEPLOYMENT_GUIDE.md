# Docker 部署指南

## 🚀 快速啟動

### 1. 確保 Docker 和 Docker Compose 已安裝
```bash
docker --version
docker-compose --version
```

### 2. 克隆並進入專案目錄
```bash
cd /Users/jason_chang/Desktop/coding/summer_project/pracitce_final_project
```

### 3. 構建並啟動所有服務
```bash
# 構建映像檔
docker-compose build

# 啟動所有服務 (背景執行)
docker-compose up -d

# 查看服務狀態
docker-compose ps
```

### 4. 等待服務啟動完成
```bash
# 監控啟動日誌
docker-compose logs -f

# 檢查特定服務日誌
docker-compose logs backend
docker-compose logs frontend
docker-compose logs database
docker-compose logs n8n
```

## 🌐 服務訪問地址

| 服務 | 地址 | 說明 |
|------|------|------|
| 前端應用 | http://localhost:3000 | React 智能單字助手 |
| 後端 API | http://localhost:8000 | FastAPI 文檔 |
| 資料庫 | localhost:3306 | MySQL (user:user123) |
| n8n 工作流 | http://localhost:5678 | 自動化工具 (admin:password123) |

## 🔧 常用指令

### 服務管理
```bash
# 啟動服務
docker-compose up -d

# 停止服務
docker-compose down

# 重啟特定服務
docker-compose restart backend

# 查看實時日誌
docker-compose logs -f backend
```

### 資料庫管理
```bash
# 進入資料庫容器
docker-compose exec database mysql -u user -puser123 text_interpreter_db

# 備份資料庫
docker-compose exec database mysqldump -u user -puser123 text_interpreter_db > backup.sql

# 恢復資料庫
docker-compose exec -T database mysql -u user -puser123 text_interpreter_db < backup.sql
```

### 開發模式
```bash
# 重新構建並啟動
docker-compose down && docker-compose build && docker-compose up -d

# 只重建特定服務
docker-compose build backend && docker-compose up -d backend
```

## 🐛 故障排除

### 1. 服務無法啟動
```bash
# 檢查服務狀態
docker-compose ps

# 查看錯誤日誌
docker-compose logs [service-name]

# 檢查端口占用
netstat -tulpn | grep :3000
netstat -tulpn | grep :8000
```

### 2. 資料庫連接問題
```bash
# 檢查資料庫健康狀態
docker-compose exec database mysqladmin ping -h localhost -u user -puser123

# 查看資料庫日誌
docker-compose logs database
```

### 3. 前端無法連接後端
- 檢查 CORS 設定
- 確認後端服務正常運行
- 檢查 Nginx 代理配置

### 4. OCR 功能異常
```bash
# 進入後端容器檢查 tesseract
docker-compose exec backend tesseract --version

# 檢查中文語言包
docker-compose exec backend tesseract --list-langs
```

## 🔒 安全注意事項

### 生產環境部署前請修改：
1. `.env` 檔案中的密碼和密鑰
2. n8n 的預設用戶名密碼
3. MySQL root 密碼
4. JWT SECRET_KEY

### 建議的安全配置：
```bash
# 生成隨機密鑰
openssl rand -hex 32

# 修改 .env 檔案
SECRET_KEY=your-generated-secret-key
MYSQL_ROOT_PASSWORD=your-secure-password
N8N_BASIC_AUTH_PASSWORD=your-secure-password
```

## 📊 監控和日誌

### 檢查系統資源使用
```bash
# 查看容器資源使用
docker stats

# 查看磁碟使用
docker system df
```

### 清理系統
```bash
# 清理未使用的映像檔
docker image prune

# 清理所有未使用的資源
docker system prune -a
```

## 🔄 更新和維護

### 更新應用程式碼
```bash
# 拉取最新代碼
git pull

# 重建並重啟
docker-compose down
docker-compose build
docker-compose up -d
```

### 資料備份
```bash
# 備份 MySQL 資料
docker-compose exec database mysqldump -u user -puser123 --all-databases > mysql_backup.sql

# 備份 n8n 資料
docker cp wordhelper_n8n:/home/node/.n8n ./n8n_backup
```

## 🆘 緊急恢復

### 完全重置
```bash
# 停止並刪除所有容器和卷積
docker-compose down -v

# 清理所有相關映像檔
docker rmi $(docker images -q)

# 重新構建啟動
docker-compose build --no-cache
docker-compose up -d
```

---

**🎉 部署完成後，你可以開始使用智能單字助手了！**
