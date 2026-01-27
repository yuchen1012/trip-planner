from fastapi import FastAPI
from hello_agents import SimpleAgent
from starlette.middleware.cors import CORSMiddleware

from backend.app.api.routes import trip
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

app.include_router(trip.router)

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

@app.get("/llm-check")
async def llm_check():
    simple_agent = SimpleAgent(
        name="check",
        llm = get_llm()
    )
    result = simple_agent.run("你好，你是谁？")
    return {"status": "OK", "result": result}

if __name__ == "__main__":
    import uvicorn

    uvicorn.run(
        "app.api.main:app",
        host=settings.host,
        port=settings.port,
        reload=True
    )
