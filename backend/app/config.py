from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    database_url: str
    cors_origins: str = "http://localhost:5173"

    class Config:
        env_file = ".env"


# Instance unique importée partout dans l'app
settings = Settings()