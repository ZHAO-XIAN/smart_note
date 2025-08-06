# Alembic 就像是「資料庫的 Git」版本控制工具：
| 功能   | Git 做什麼                    | Alembic 做什麼                         |
| ---- | -------------------------- | ----------------------------------- |
| 建立版本 | `git commit -m "xxx"`      | `alembic revision -m "新增 email 欄位"` |
| 應用變更 | `git push/pull`            | `alembic upgrade head` 套用到資料庫       |
| 回滾   | `git reset`、`git checkout` | `alembic downgrade <版本>` 回到舊資料表結構   |
| 追蹤歷史 | `git log`                  | Alembic 的遷移版本檔案可以追蹤每次變動             |
| 協作開發 | 團隊同步程式碼                    | 團隊成員也能同步資料表結構                       |

# 舉例比較
Git 範例：
```bash
git init
git add .
git commit -m "初始化專案"
```
Alembic 範例：
```bash
alembic init migrations
alembic revision --autogenerate -m "初始化資料表"
alembic upgrade head
```

# 指令：
```bash
# 檢查狀態
alembic current              # 查看當前版本
alembic check               # 檢查是否有未應用的更改
alembic history             # 查看遷移歷史

# 創建遷移
alembic revision --autogenerate -m "描述"  # 自動生成遷移

# 應用遷移
alembic upgrade head        # 升級到最新版本
alembic upgrade +1          # 升級一個版本

# 回退遷移
alembic downgrade -1        # 回退一個版本
alembic downgrade <revision> # 回退到指定版本
```