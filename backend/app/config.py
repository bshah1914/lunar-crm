from typing import Optional

from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    DATABASE_URL: str = "postgresql://crm_user:crm_pass@db:5432/crm_db"
    REDIS_URL: str = "redis://redis:6379/0"
    SECRET_KEY: str = "change-this-to-a-secure-random-secret-key"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30
    OPENAI_API_KEY: Optional[str] = None
    OPENAI_MODEL: str = "gpt-3.5-turbo"
    APP_NAME: str = "AI-Powered CRM"

    class Config:
        env_file = ".env"


settings = Settings()
