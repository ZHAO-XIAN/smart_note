# 異步連接是做什麼的？
異步（Asynchronous）連接是配合 非同步框架（如 FastAPI、asyncio） 使用的資料庫連線方式，目的是提升效能，讓伺服器在等待資料庫回應時能「不阻塞」其他工作。

# 同步與異步差別？
| 比較項目      | 同步 (sync)                  | 異步 (async)                              |
| --------- | -------------------------- | --------------------------------------- |
| 操作方式      | 傳統方式，阻塞式                   | 非阻塞，配合 async/await 使用                   |
| 適合場景      | 小型程式、資料處理、腳本               | 高併發 Web API、FastAPI、背景任務等               |
| Python 模組 | `sqlalchemy` + `pymysql` 等 | `sqlalchemy.ext.asyncio` + `aiomysql` 等 |
| 範例程式      | `db.query(...).all()`      | `await db.execute(...)`                 |

# Session 是什麼？
Session 是 SQLAlchemy 中的「資料庫操作會話」單位，你可以把它想成「連到資料庫的臨時工作站」，你所有的操作（新增、查詢、更新、刪除）都是透過這個 Session 發送出去。

# 各函式與變數功能詳細解釋
| 區塊/函式名                      | 解釋與功能說明                                                  |
| --------------------------- | -------------------------------------------------------- |
| `load_dotenv()`             | 從 `.env` 檔讀取設定，載入環境變數，如資料庫連線字串                           |
| `DATABASE_URL`              | 同步用的連線字串（MySQL + pymysql）                                |
| `ASYNC_DATABASE_URL`        | 異步用的連線字串（MySQL + aiomysql）                               |
| `create_engine()`           | 建立同步資料庫引擎，支援 Alembic 遷移或批次處理                             |
| `create_async_engine()`     | 建立異步資料庫引擎，供 FastAPI 或 async background tasks 使用          |
| `SessionLocal`              | 同步資料庫會話工廠，用來建立 Session                                   |
| `AsyncSessionLocal`         | 異步會話工廠，用來建立 AsyncSession                                 |
| `Base = declarative_base()` | 用來建立所有資料表模型的基底類別                                         |
| `get_async_db()`            | FastAPI 的「異步依賴注入函式」，會回傳一個 `AsyncSession`，供路由中使用          |
| `get_sync_db()`             | 同步版本的 `Session`，常在非 async 的腳本中用，例如 Alembic 遷移            |
| `init_db()`                 | 異步初始化函式，將所有模型在資料庫中建立出來（相當於 `Base.metadata.create_all()`） |


# 建立了兩個資料庫（同步、異步）？
實際上，它只連接「一個資料庫」，不是建立兩個資料庫！只是連接方式不同（同步 vs 異步）
它們連接的其實是「同一個資料庫：text_interpreter_db」

# connection.py 功能
主要就是在做「建立與資料庫連線的設定」，而且同時支援 同步 和 異步 的使用場景．
提供同步與異步方式操作資料庫的連線與操作工具（engine、session、Base、依賴注入）