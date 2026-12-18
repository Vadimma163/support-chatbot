import os

DATABASE_URL = os.getenv("DATABASE_URL", "sqlite+aiosqlite:///./boxing_club.db")

SECRET_KEY = os.getenv("SECRET_KEY", "boxing-club-dev-secret-key-change-me-in-prod")
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60

# адреса, с которых фронтенд может обращаться к API (CORS)
CORS_ORIGINS = [
    "http://localhost:5500",
    "http://127.0.0.1:5500",
    "http://localhost:8080",
    "http://127.0.0.1:8080",
]
