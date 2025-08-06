# models.py 功能：
主要是定義資料庫的表格結構（即 資料模型），以及表格之間的關聯。

# 各資料表內容
1. User 表（用戶）
欄位：

id（主鍵）

username（唯一，用戶名）

email（唯一，用戶郵箱）

hashed_password（加密後的密碼）

created_at（創建時間）

updated_at（更新時間）

is_active（是否啟用）

關聯：

wordbooks: 一個用戶可以擁有多個單字本（WordBook）。

user_words: 一個用戶可以擁有多個單字記錄（UserWord）。

favorites: 一個用戶可以擁有多個最愛單字（FavoriteWord）。

2. Word 表（單字）
欄位：

id（主鍵）

word（單字，唯一索引）

translation（翻譯）

definition（定義）

example_sentence（例句）

synonyms（同義詞列表）

pronunciation（發音）

parsing_data（解析數據）

created_at（創建時間）

updated_at（更新時間）

關聯：

user_words: 多個 UserWord 表與 Word 表關聯，表示某個單字被多個用戶所查詢。

wordbook_entries: 多個 WordBookEntry 表與 Word 表關聯，表示某個單字被多個單字本所收錄。

favorites: 多個 FavoriteWord 表與 Word 表關聯，表示某個單字是多個用戶的最愛。

3. UserWord 表（用戶單字記錄）
欄位：

id（主鍵）

user_id（外鍵，關聯到 User 表）

word_id（外鍵，關聯到 Word 表）

query_count（查詢次數）

last_queried_at（最後查詢時間）

created_at（創建時間）

parsing_confidence（解析信心度）

model_used（使用的 AI 模型）

parsing_methods（解析方法）

關聯：

user: 每個 UserWord 都對應到一個 User（用戶）。

word: 每個 UserWord 都對應到一個 Word（單字）。

唯一約束：

每個 user_id 和 word_id 組合必須唯一。

4. WordBook 表（單字本）
欄位：

id（主鍵）

user_id（外鍵，關聯到 User 表）

name（單字本名稱）

description（單字本描述）

created_at（創建時間）

updated_at（更新時間）

關聯：

owner: 每個 WordBook 由一個 User 擁有。

entries: 每個 WordBook 可能包含多個 WordBookEntry（單字條目）。

5. WordBookEntry 表（單字本條目）
欄位：

id（主鍵）

wordbook_id（外鍵，關聯到 WordBook 表）

word_id（外鍵，關聯到 Word 表）

notes（用戶筆記）

mastery_level（掌握程度，1 到 5）

added_at（添加時間）

updated_at（更新時間）

關聯：

wordbook: 每個 WordBookEntry 都屬於一個 WordBook。

word: 每個 WordBookEntry 都對應到一個 Word。

唯一約束：

每個 wordbook_id 和 word_id 組合必須唯一。

6. FavoriteWord 表（最愛單字）
欄位：

id（主鍵）

user_id（外鍵，關聯到 User 表）

word_id（外鍵，關聯到 Word 表）

ex_sentence（用戶自定義例句）

similar_words（相關單字）

created_at（創建時間）

關聯：

user: 每個 FavoriteWord 都對應到一個 User（用戶）。

word: 每個 FavoriteWord 都對應到一個 Word（單字）。

唯一約束：

每個 user_id 和 word_id 組合必須唯一。

📊 資料表關聯圖（ERD）簡單概述：
User -> WordBook: 一個用戶有多個單字本。

User -> UserWord: 一個用戶查詢過的單字記錄。

User -> FavoriteWord: 一個用戶的最愛單字。

Word -> UserWord: 一個單字在多個用戶的查詢記錄中出現。

Word -> WordBookEntry: 一個單字出現在多個單字本條目中。

Word -> FavoriteWord: 一個單字可能是多個用戶的最愛。