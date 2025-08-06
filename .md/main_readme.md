# @asynccontextmanager 是什麼？不加會發生什麼？
@asynccontextmanager 來自 Python 的 contextlib 模組，它的作用是用來管理 應用程式的生命週期（lifespan），特別適合在應用程式「啟動」或「關閉」時執行初始化與清理工作的程式碼。

# 不加會怎樣？
資料庫初始化（像 await init_db()）就不會自動執行，除非你手動在某處加上。
清理動作（例如釋放資源、紀錄 log 等）也不會自動執行。

# CORS 是什麼？為什麼要設定？
CORS（Cross-Origin Resource Sharing）跨來源資源分享：
在瀏覽器中，如果你的前端在一個來源（例如 http://localhost:3000）而你的後端 API 是在另一個來源（例如 http://localhost:8000），這就會觸發瀏覽器的 CORS 安全限制機制。
預設情況下，瀏覽器會阻止這種跨來源請求，除非後端明確允許。


# 總結：
| 功能                     | 說明                             | 不加的後果              |
| ---------------------- | ------------------------------ | ------------------ |
| `@asynccontextmanager` | 控制 FastAPI 的應用啟動與關閉過程（如初始化 DB） | 資料庫不會初始化；關閉清理也不執行  |
| `CORS Middleware`      | 允許跨域 API 請求（前後端分離架構必備）         | 前端會因瀏覽器限制而無法呼叫 API |

