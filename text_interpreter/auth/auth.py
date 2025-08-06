from jose import JWTError, jwt
from datetime import datetime, timedelta, timezone
from config import AuthConfig

# 建立 JWT token
def create_access_token(data: dict, expires_delta: timedelta = None):
    to_encode = data.copy()
    expire = datetime.now(timezone.utc) + (expires_delta or timedelta(minutes=15))
    to_encode.update({"exp": expire})
    return jwt.encode(
        to_encode,
        AuthConfig.SECRET_KEY,
        algorithm=AuthConfig.ALGORITHM
    )

# 解碼 JWT token
def decode_access_token(token: str):
    return jwt.decode(
        token,
        AuthConfig.SECRET_KEY,
        algorithms=[AuthConfig.ALGORITHM]
    )
