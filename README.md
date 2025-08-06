# 🎯 WordHelper - AI智能英語學習平台

一個基於 AI 的全方位英語學習平台，集成了 OCR 文字識別、智能翻譯、單字管理、學習進度追蹤等功能，讓英語學習更加高效和智能化。

## ✨ 主要功能

### 🔍 智能文字識別與翻譯
- **OCR 文字識別**：上傳圖片自動識別英文文字
- **AI 多平台翻譯**：集成 Google Gemini、OpenAI、Claude、Groq 等多種 AI 平台
- **智能解析**：自動解析單字、句子結構、語法要點

### 📚 個人化學習管理
- **單字收藏**：收藏重要單字，建立個人詞彙庫
- **學習歷史**：記錄所有查詢和學習軌跡
- **單字本功能**：創建分類單字本，系統化管理詞彙
- **學習統計**：可視化學習進度和成效分析

### 🤖 LINE Bot 整合
- **即時互動**：透過 LINE Bot 隨時隨地學習
- **N8N 工作流**：自動化學習提醒和內容推送
- **智能回覆**：AI 驅動的對話式學習體驗

## 🏗️ 技術架構

### 後端 (FastAPI)
- **框架**：FastAPI + Python 3.12
- **資料庫**：MySQL 8.0 with SQLAlchemy ORM
- **認證**：JWT Token 認證系統
- **AI 整合**：多平台 AI API 整合
- **圖像處理**：Tesseract OCR + PIL

### 前端 (React)
- **框架**：React 18 + Vite
- **UI 框架**：Ant Design
- **狀態管理**：React Query
- **路由**：React Router Dom
- **圖表**：Recharts
- **HTTP 客戶端**：Axios

### 服務整合
- **容器化**：Docker + Docker Compose
- **自動化**：N8N 工作流引擎
- **訊息整合**：LINE Bot API
- **反向代理**：Nginx

## 🚀 快速開始

### 前置需求
- Docker 和 Docker Compose
- Git
- Node.js 18+ (如需本地開發)
- Python 3.12+ (如需本地開發)

### 1. 克隆專案
```bash
git clone <repository-url>
cd pracitce_final_project
```

### 2. 環境設定
```bash
# 複製環境變數文件
cp text_interpreter/.env.example text_interpreter/.env
cp smart_note/.env.example smart_note/.env

# 編輯環境變數，設定 API Keys
nano text_interpreter/.env
```

必要的環境變數：
```env
# AI API Keys
GEMINI_API_KEY=your-gemini-api-key
GROQ_API_KEY=your-groq-api-key
OPENAI_API_KEY=your-openai-api-key
CLAUDE_API_KEY=your-claude-api-key

# 資料庫設定
DATABASE_URL=mysql+pymysql://user:user123@database:3306/text_interpreter_db
SECRET_KEY=your-super-secret-key

# LINE Bot (可選)
LINE_CHANNEL_ACCESS_TOKEN=your-line-token
LINE_CHANNEL_SECRET=your-line-secret
```

### 3. 使用 Docker 啟動
```bash
# 構建並啟動所有服務
docker-compose up -d

# 查看服務狀態
docker-compose ps

# 查看日誌
docker-compose logs -f
```

### 4. 訪問應用
- **前端應用**：http://localhost:3000
- **後端 API**：http://localhost:8000
- **API 文檔**：http://localhost:8000/docs
- **N8N 工作流**：http://localhost:5679 (admin/password123)
- **資料庫**：localhost:3307

## 📖 使用指南

### 用戶註冊和登入
1. 訪問 http://localhost:3000
2. 點擊「註冊」創建新帳號
3. 使用電子郵件和密碼登入

### OCR 文字識別
1. 在首頁點擊「文字識別」
2. 上傳包含英文的圖片
3. 系統自動識別文字並提供翻譯

### 單字管理
1. 在翻譯結果中點擊「收藏」按鈕
2. 進入「我的收藏」查看已收藏單字
3. 創建單字本進行分類管理

### 學習追蹤
1. 訪問「學習統計」頁面
2. 查看學習進度和成效分析
3. 檢視學習歷史記錄

## 🛠️ 開發指南

### 本地開發環境

#### 後端開發
```bash
cd text_interpreter

# 創建虛擬環境
python -m venv venv
source venv/bin/activate  # Linux/Mac
# 或 venv\Scripts\activate  # Windows

# 安裝依賴
pip install -r requirements.txt

# 運行開發服務器
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

#### 前端開發
```bash
cd smart_note

# 安裝依賴
npm install

# 運行開發服務器
npm run dev
```

### 資料庫遷移
```bash
# 進入後端容器
docker-compose exec backend bash

# 運行遷移
alembic upgrade head

# 創建新遷移
alembic revision --autogenerate -m "描述"
```

### API 測試
- Swagger UI: http://localhost:8000/docs
- ReDoc: http://localhost:8000/redoc

## 📁 專案結構

```
pracitce_final_project/
├── README.md                 # 專案說明文件
├── docker-compose.yml        # Docker 服務編排
├── .gitignore                # Git 忽略檔案
│
├── text_interpreter/         # 後端 FastAPI 應用
│   ├── main.py              # 應用入口點
│   ├── requirements.txt     # Python 依賴
│   ├── Dockerfile           # 後端 Docker 配置
│   ├── config.py           # 應用配置
│   │
│   ├── api/                # API 相關模組
│   ├── auth/               # 認證模組
│   ├── database/           # 資料庫模組
│   ├── models/             # 資料模型
│   ├── routes/             # API 路由
│   ├── services/           # 業務邏輯服務
│   └── migrations/         # 資料庫遷移檔案
│
├── smart_note/              # 前端 React 應用
│   ├── package.json        # Node.js 依賴
│   ├── Dockerfile          # 前端 Docker 配置
│   ├── vite.config.js      # Vite 配置
│   │
│   ├── public/             # 靜態資源
│   └── src/                # 源代碼
│       ├── components/     # React 組件
│       ├── pages/          # 頁面組件
│       ├── services/       # API 服務
│       ├── contexts/       # React Context
│       └── routes/         # 路由配置
│
└── n8n-workflows/          # N8N 工作流配置
    ├── README.md
    └── *.json              # 工作流定義檔案
```

## 🔧 常用命令

### Docker 管理
```bash
# 重新構建服務
docker-compose build

# 重啟特定服務
docker-compose restart backend

# 查看服務日誌
docker-compose logs -f backend

# 進入容器
docker-compose exec backend bash

# 停止所有服務
docker-compose down

# 清理未使用的資源
docker system prune -a
```

### 開發工具
```bash
# 後端程式碼格式化
black text_interpreter/

# 前端程式碼檢查
cd smart_note && npm run lint

# 運行測試
pytest text_interpreter/tests/
```

## 🔒 安全性考量

- JWT Token 認證
- 密碼 bcrypt 加密
- CORS 政策配置
- API 速率限制
- 輸入驗證和清理
- SQL 注入防護

## 🚀 部署指南

### 生產環境部署
1. 修改環境變數為生產配置
2. 設定反向代理 (Nginx)
3. 配置 SSL 憑證
4. 設定監控和日誌
5. 備份策略規劃

### 環境變數配置
```env
# 生產環境設定
NODE_ENV=production
SECRET_KEY=your-production-secret-key
DATABASE_URL=your-production-database-url
```

## 🤝 貢獻指南

1. Fork 這個專案
2. 創建功能分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 開啟 Pull Request

## 📝 版本歷史

- **v1.0.0** - 初始版本發布
  - 基本 OCR 功能
  - AI 翻譯整合
  - 用戶認證系統
  - 單字管理功能

## 🐛 已知問題

- 某些複雜圖片的 OCR 識別精度有待提升
- N8N 工作流的錯誤處理需要加強
- 移動端界面需要進一步優化

## 📞 支援與聯繫

- **Issues**: [GitHub Issues](repository-issues-url)
- **文檔**: [Wiki](repository-wiki-url)
- **Email**: your-email@example.com

## 📄 授權

本專案採用 MIT 授權 - 詳見 [LICENSE](LICENSE) 檔案

---

**WordHelper** - 讓 AI 助力您的英語學習之旅 🚀
