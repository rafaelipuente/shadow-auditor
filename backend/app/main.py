from fastapi import FastAPI
from app.api.endpoints import webhook, feed

app = FastAPI(
    title="Shadow-Auditor API",
    description="Autonomous AI Security Auditor Backend",
    version="0.1.0"
)

app.include_router(webhook.router, prefix="/api/v1/webhook", tags=["webhook"])
app.include_router(feed.router, prefix="/api/v1/feed", tags=["feed"])

@app.get("/health")
async def health_check():
    return {"status": "ok", "service": "Shadow-Auditor Backend"}
