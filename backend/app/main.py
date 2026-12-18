import time

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.config import CORS_ORIGINS
from app.logger import logger
from app.routers import auth, chat

app = FastAPI(
    title="Чат-бот боксёрского клуба «Железный хук»",
    description="API чат-бота поддержки: абонементы, расписание и тренировки.",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# логирование запросов
@app.middleware("http")
async def log_requests(request: Request, call_next):
    start = time.perf_counter()
    response = await call_next(request)
    duration = (time.perf_counter() - start) * 1000
    message = "%s %s -> %s (%.1f мс)"
    if response.status_code >= 400:
        logger.warning(message, request.method, request.url.path, response.status_code, duration)
    else:
        logger.info(message, request.method, request.url.path, response.status_code, duration)
    return response


# логирование ошибок
@app.exception_handler(RequestValidationError)
async def validation_error_handler(request: Request, exc: RequestValidationError) -> JSONResponse:
    errors = []
    for error in exc.errors():
        field = ".".join(str(part) for part in error["loc"][1:])
        errors.append({"field": field, "message": error["msg"].replace("Value error, ", "")})

    logger.warning("Ошибка валидации %s %s: %s", request.method, request.url.path, errors)
    return JSONResponse(
        status_code=422,
        content={"detail": errors[0]["message"] if errors else "Некорректные данные", "errors": errors},
    )


@app.exception_handler(Exception)
async def server_error_handler(request: Request, exc: Exception) -> JSONResponse:
    logger.exception("Необработанная ошибка %s %s", request.method, request.url.path)
    return JSONResponse(status_code=500, content={"detail": "Внутренняя ошибка сервера"})


app.include_router(auth.router)
app.include_router(chat.router)
