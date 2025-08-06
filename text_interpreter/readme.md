# v1
project/
├── main.py                 <- FastAPI 入口
├── config.py               <- 模型參數與設定
├── auth/
│   └── auth.py             <- JWT 驗證邏輯
├── routes/
│   ├── chat.py             <- /chat 路由
│   ├── ocr.py              <- /ocr 路由
│   └── config.py           <- /config 和 /switch-model
├── models/
│   ├── schemas.py          <- 所有 Pydantic 模型
│   └── user_model.py       <- 未來資料庫 ORM 用的
├── services/
│   ├── llm_client.py       <- Gemini / OpenAI / Claude 的共用邏輯
│   └── ocr_utils.py        <- OCR 處理邏輯
└── requirements.txt

# v2
project/
├── main.py                     ← FastAPI 啟動入口
├── config.py                   ← 全域設定（SECRET_KEY, EXPIRE 等）
├── auth/
│   ├── auth.py                 ← JWT 處理邏輯（token encode/decode）
│   └── user_auth.py            ← 使用者驗證邏輯（登入、註冊、載入JSON）
├── routes/
│   ├── chat.py
│   ├── ocr.py
│   ├── config.py
│   └── auth_route.py           ← 路由：/register /login /me
├── models/
│   ├── schemas.py              ← Pydantic：UserCreate / Login / Token / UserOut
│   └── user_model.py           ← 預留給 SQLAlchemy（目前可先放空或放 User 類別）
├── services/
│   ├── llm_client.py
│   └── ocr_utils.py
└── requirements.txt
