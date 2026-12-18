from fastapi import APIRouter, Depends, HTTPException, Path
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.bot import get_bot_reply
from app.database import get_db
from app.deps import get_current_user
from app.logger import logger
from app.models import Message, Session, User
from app.schemas import ChatReply, HistoryOut, MessageCreate, SessionOut

router = APIRouter(prefix="/chat", tags=["chat"])


async def get_own_session(session_id: int, user: User, db: AsyncSession) -> Session:
    session = await db.get(Session, session_id)
    if session is None:
        raise HTTPException(status_code=404, detail="Сессия не найдена")
    # проверка, что сессия принадлежит текущему пользователю
    if session.user_id != user.id:
        logger.warning("Пользователь %s пытался открыть чужую сессию %s", user.id, session_id)
        raise HTTPException(status_code=403, detail="Эта сессия вам не принадлежит")
    return session


@router.post("/session", response_model=SessionOut, status_code=201)
async def create_session(
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> Session:
    session = Session(user_id=user.id)
    db.add(session)
    await db.commit()
    await db.refresh(session)
    logger.info("Создана сессия %s для пользователя %s", session.id, user.id)
    return session


@router.post("/message", response_model=ChatReply)
async def send_message(
    data: MessageCreate,
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> dict[str, Message]:
    session = await get_own_session(data.session_id, user, db)

    user_message = Message(session_id=session.id, sender="user", text=data.text)
    bot_message = Message(session_id=session.id, sender="bot", text=get_bot_reply(data.text))
    db.add_all([user_message, bot_message])
    await db.commit()
    await db.refresh(user_message)
    await db.refresh(bot_message)

    return {"user_message": user_message, "bot_message": bot_message}


@router.get("/history/{session_id}", response_model=HistoryOut)
async def get_history(
    session_id: int = Path(gt=0),
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> dict:
    session = await get_own_session(session_id, user, db)

    result = await db.execute(
        select(Message).where(Message.session_id == session.id).order_by(Message.id)
    )
    return {"session_id": session.id, "messages": result.scalars().all()}
