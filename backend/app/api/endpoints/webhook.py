import json
from fastapi import APIRouter, Request, HTTPException, BackgroundTasks
from app.services.scanner import run_security_scan
from app.api.endpoints.feed import broadcast_event

router = APIRouter()

async def process_push_event(payload: dict):
    """
    Background task to process push event:
    1. Extract Repo URL and Branch
    2. Notify Feed (Start)
    3. Run Scan
    4. Notify Feed (Result)
    """
    try:
        repo_url = payload.get("repository", {}).get("clone_url")
        # ref looks like "refs/heads/main"
        ref = payload.get("ref", "")
        branch = ref.split("/")[-1] if ref else "main"

        if not repo_url:
            return

        # Notify Start
        start_msg = json.dumps({
            "type": "start",
            "repo": repo_url,
            "branch": branch,
            "message": "Scanning initiated..."
        })
        await broadcast_event(start_msg)

        # Run Scan
        scan_result = await run_security_scan(repo_url, branch)

        # Notify Completion
        complete_msg = json.dumps({
            "type": "complete",
            "repo": repo_url,
            "branch": branch,
            "results": scan_result
        })
        await broadcast_event(complete_msg)

    except Exception as e:
        error_msg = json.dumps({
            "type": "error",
            "message": str(e)
        })
        await broadcast_event(error_msg)

@router.post("/")
async def receive_webhook(request: Request, background_tasks: BackgroundTasks):
    """
    Receive GitHub events.
    """
    try:
        event_type = request.headers.get("X-GitHub-Event")
        
        if event_type == "push":
            payload = await request.json()
            background_tasks.add_task(process_push_event, payload)
            return {"status": "accepted", "message": "Scan queued"}
            
        return {"status": "ignored", "message": f"Event {event_type} ignored"}

    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))
