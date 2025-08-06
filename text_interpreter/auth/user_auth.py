import json
import os
from passlib.context import CryptContext
from datetime import datetime, timezone
from config import AuthConfig


pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

def load_users():
    if os.path.exists(AuthConfig.USERS_FILE):
        with open(AuthConfig.USERS_FILE, 'r', encoding='utf-8') as f:
            return json.load(f)
    return {}

def save_users(users):
    with open(AuthConfig.USERS_FILE, 'w', encoding='utf-8') as f:
        json.dump(users, f, ensure_ascii=False, indent=2, default=str)

def create_user(username, email, password):
    users = load_users()
    if username in users:
        raise ValueError("用戶名已存在")
    if any(user["email"] == email for user in users.values()):
        raise ValueError("電子郵件已被使用")
    
    hashed_pw = pwd_context.hash(password)
    users[username] = {
        "username": username,
        "email": email,
        "hashed_password": hashed_pw,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    save_users(users)
    return users[username]

def authenticate_user(username: str, password: str):
    users = load_users()
    user = users.get(username)
    if not user:
        return None
    if not pwd_context.verify(password, user["hashed_password"]):
        return None
    return user
