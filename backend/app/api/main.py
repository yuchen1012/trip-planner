from fastapi import FastAPI
from starlette.middleware.cors import CORSMiddleware

from backend.app.config import get_settings
from backend.app.services.llm_service import get_llm

settings = get_settings()

# 创建FastAPI应用
app = FastAPI(
    title = settings.app_name,
    version=settings.app_version,
    description = "基于HelloAgent框架的智能旅行规划助手API"
)

# 配置CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.get_cors_origins_list(),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
async def root():
    """根路径"""
    return {
        "name": settings.app_name,
        "version": settings.app_version,
        "status": "running",
        "docs": "/docs",
        "redoc": "/redoc"
    }


@app.get("/health-check")
async def health():
    return {"status": "OK"}

if __name__ == "__main__":
    import uvicorn

    uvicorn.run(
        "app.api.main:app",
        host=settings.host,
        port=settings.port,
        reload=True
    )
