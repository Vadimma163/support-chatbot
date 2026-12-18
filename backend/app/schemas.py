import re
from datetime import datetime, timezone

from pydantic import BaseModel, ConfigDict, Field, field_serializer, field_validator


class UserCreate(BaseModel):
    username: str = Field(min_length=3, max_length=50)
    password: str = Field(min_length=6, max_length=32)

    @field_validator("username")
    @classmethod
    def check_username(cls, value: str) -> str:
        value = value.strip()
        if len(value) < 3:
            raise ValueError("Логин должен быть не короче 3 символов")
        if not re.fullmatch(r"\w+", value):
            raise ValueError("Логин может содержать только буквы, цифры и _")
        return value

    @field_validator("password")
    @classmethod
    def check_password(cls, value: str) -> str:
        # bcrypt работает максимум с 72 байтами
        if len(value.encode("utf-8")) > 72:
            raise ValueError("Пароль слишком длинный")
        return value


class UserLogin(BaseModel):
    username: str = Field(min_length=1, max_length=50)
    password: str = Field(min_length=1, max_length=32)


class UserOut(BaseModel):
    id: int
    username: str

    model_config = ConfigDict(from_attributes=True)


class Token(BaseModel):
    access_token: str
    token_type: str


class SessionOut(BaseModel):
    id: int
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class MessageCreate(BaseModel):
    session_id: int = Field(gt=0)
    text: str = Field(min_length=1, max_length=500)

    @field_validator("text")
    @classmethod
    def check_text(cls, value: str) -> str:
        value = value.strip()
        if not value:
            raise ValueError("Сообщение не может быть пустым")
        return value


class MessageOut(BaseModel):
    id: int
    sender: str
    text: str
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)

    @field_serializer("created_at")
    def serialize_date(self, value: datetime) -> str:
        # в sqlite время хранится без часового пояса, а оно всегда в UTC
        if value.tzinfo is None:
            value = value.replace(tzinfo=timezone.utc)
        return value.isoformat()


class ChatReply(BaseModel):
    user_message: MessageOut
    bot_message: MessageOut


class HistoryOut(BaseModel):
    session_id: int
    messages: list[MessageOut]
