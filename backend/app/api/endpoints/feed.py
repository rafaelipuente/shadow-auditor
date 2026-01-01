import asyncio
from fastapi import APIRouter, Request
from sse_starlette.sse import EventSourceResponse
import logging

router = APIRouter()
logger = logging.getLogger("uvicorn")

# Global queue to store scan events
# In a production app, use Redis or a similar message broker
event_queue = asyncio.Queue()

async def get_event_generator(request: Request):
    """
    Generator for Server-Sent Events.
    """
    while True:
        if await request.is_disconnected():
            break

        # Wait for new events
        data = await event_queue.get()
        yield {
            "event": "scan-update",
            "data": data 
        }

@router.get("/stream")
async def run_events_stream(request: Request):
    """
    SSE Endpoint for live scan updates.
    """
    return EventSourceResponse(get_event_generator(request))

async def broadcast_event(data: str):
    """
    Helper to push event to queue.
    """
    await event_queue.put(data)
