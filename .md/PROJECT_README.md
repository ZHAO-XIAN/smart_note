# 智能單字助手 - 完整專案

這是一個基於 FastAPI + React 的智能單字學習管理系統，支援多種 AI 模型的單字翻譯和學習功能。

## 專案結構

```
pracitce_final_project/
├── text_interpreter/          # 後端 FastAPI 應用
│   ├── main.py               # 應用入口
│   ├── requirements.txt      # Python 依賴
│   ├── config.py            # 配置文件
│   ├── routes/              # API 路由
│   ├── services/            # 業務邏輯
│   ├── models/              # 數據模型
│   ├── database/            # 資料庫相關
│   └── auth/                # 認證相關
├── smart_note/               # 前端 React 應用
│   ├── src/                 # 源碼
│   ├── package.json         # Node.js 依賴
│   └── vite.config.js       # 建構配置
└── *.md                     # 文檔和說明
```

## 功能特色

### 後端功能
- **多 AI 模型支援**: Google Gemini、OpenAI、Claude
- **OCR 文字識別**: 圖片文字提取
- **用戶認證**: JWT Token 認證系統
- **單字管理**: 翻譯、收藏、歷史記錄
- **單字本功能**: 自定義分類管理
- **資料庫**: SQLAlchemy + PostgreSQL/MySQL

### 前端功能
- **現代化 UI**: 基於 Ant Design
- **單字翻譯**: 支援多語言翻譯
- **OCR 功能**: 拍照/上傳圖片識別文字
- **學習管理**: 單字本、歷史記錄、統計
- **用戶系統**: 註冊、登入、個人資料

## 快速開始

### 後端啟動

```bash
cd text_interpreter
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

### 前端啟動

```bash
cd smart_note
npm install
npm run dev
```

## API 端點

- `GET /docs` - API 文檔
- `POST /auth/register` - 用戶註冊
- `POST /auth/login` - 用戶登入
- `POST /chat` - AI 翻譯
- `POST /ocr` - OCR 識別
- `GET /history/words` - 單字歷史
- `GET /wordbooks` - 單字本列表

## 環境要求

### 後端
- Python 3.8+
- PostgreSQL 或 MySQL
- API Keys: Google Gemini, OpenAI, Claude

### 前端
- Node.js 16+
- Modern Web Browser

## 配置說明

在 `text_interpreter/.env` 中配置：

```
DATABASE_URL=postgresql://username:password@localhost/dbname
SECRET_KEY=your-secret-key
GEMINI_API_KEY=your-gemini-key
OPENAI_API_KEY=your-openai-key
CLAUDE_API_KEY=your-claude-key
```

## 技術棧

### 後端
- **框架**: FastAPI
- **資料庫**: SQLAlchemy, Alembic
- **認證**: JWT, bcrypt
- **AI 整合**: Google Gemini, OpenAI, Claude
- **OCR**: Tesseract

### 前端
- **框架**: React 18
- **構建工具**: Vite
- **UI 庫**: Ant Design
- **路由**: React Router
- **HTTP**: Axios
- **狀態管理**: Context API

## 部署建議

1. 後端可部署至 Railway, Render, 或 AWS
2. 前端可部署至 Vercel, Netlify, 或 GitHub Pages
3. 資料庫建議使用 PostgreSQL (Railway, Supabase)
4. 確保環境變數正確配置

## 開發說明

此專案已清理完成，移除了所有測試文件和不必要的檔案，保留了完整的功能代碼和文檔。專案結構清晰，可直接用於開發和部署。
