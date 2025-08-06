import os
from dotenv import load_dotenv

load_dotenv()

class ModelConfig:
    # 目前支援的提供商: "gemini", "openai", "claude", "groq"
    PROVIDER = "groq"
    
    # Gemini 配置
    GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "AIzaSyArt6B2RYIzNKTut5ZnTO3b55B6O5_L1wU")
    GEMINI_CHAT_MODEL = "gemini-2.0-flash-exp"
    
    # OpenAI 配置
    OPENAI_API_KEY = os.getenv("OPENAI_API_KEY", "your-openai-api-key-here")
    OPENAI_CHAT_MODEL = "gpt-4o"
    
    # Claude 配置
    CLAUDE_API_KEY = os.getenv("CLAUDE_API_KEY", "your-claude-api-key-here")
    CLAUDE_CHAT_MODEL = "claude-3-sonnet-20240229"

    # groq 配置
    GROQ_API_KEY = os.getenv("GROQ_API_KEY", "your-groq-api-key-here")
    GROQ_CHAT_MODEL = "meta-llama/llama-4-scout-17b-16e-instruct"

class AuthConfig:
    SECRET_KEY = os.getenv("SECRET_KEY", "your_secret_key_here")
    ALGORITHM = os.getenv("ALGORITHM", "HS256")
    ACCESS_TOKEN_EXPIRE_MINUTES = int(os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES", "30"))
    USERS_FILE = "users.json"

class DatabaseConfig:
    DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///./test_interpreter.db")
