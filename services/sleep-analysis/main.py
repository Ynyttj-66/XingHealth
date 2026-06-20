# XingHealth 睡眠分析微服务 — FastAPI 入口

from contextlib import asynccontextmanager

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from routers.sleep import router as sleep_router


# ============================================================
# 应用生命周期
# ============================================================

@asynccontextmanager
async def lifespan(app: FastAPI):
    """启动 / 关闭钩子"""
    import sys
    print(f"[sleep-analysis] 启动成功，Python {sys.version}", flush=True)
    yield
    print("[sleep-analysis] 正在关闭...", flush=True)


# ============================================================
# 应用工厂
# ============================================================

app = FastAPI(
    title="XingHealth 睡眠分析微服务",
    description="提供睡眠阶段推断、效率计算、30 天趋势分析及改善建议",
    version="1.0.0",
    lifespan=lifespan,
)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ============================================================
# 全局异常处理 —— 统一响应格式
# ============================================================

@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    """所有未捕获异常返回统一格式"""
    return JSONResponse(
        status_code=500,
        content={
            "success": False,
            "data": None,
            "message": f"服务器内部错误: {str(exc)}",
        },
    )


# ============================================================
# 健康检查
# ============================================================

@app.get("/api/health")
async def health_check():
    return {"success": True, "message": "sleep-analysis service is running", "data": None}


# ============================================================
# 注册路由
# ============================================================

app.include_router(sleep_router)


# ============================================================
# 直接运行
# ============================================================

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=3002,
        reload=True,
    )
