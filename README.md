# Shadow-Auditor

Shadow-Auditor is an **autonomous AI security auditor** designed to proactively scan and secure your codebase. This repository contains the agentic workflow system, orchestrated with Docker.

## Project Structure

- **`/backend`**: FastAPI service handling GitHub Webhooks and core scanning logic.
    - `app/api/endpoints/webhook.py`: Entry point for GitHub events.
- **`/frontend`**: Next.js 16 application providing a real-time Agent Status Dashboard.
    - `app/dashboard`: Monitoring interface for agent activity.
- **`docker-compose.yml`**: Orchestration file to run the entire stack.

## Getting Started

### Prerequisites

- Docker & Docker Compose
- Python 3.11+
- Node.js 20+

### Running the Stack

To start the agentic system locally:

```bash
docker-compose up --build
```

This will spin up:
- **Backend API**: http://localhost:8000
    - Health Check: http://localhost:8000/health
    - Docs: http://localhost:8000/docs
- **Frontend Dashboard**: http://localhost:3000

## Architecture

The system uses an event-driven architecture where:
1. GitHub Webhooks trigger the **Backend**.
2. The Backend dispatches AI agents to analyze the code.
3. Agents report status updates to the **Frontend** dashboard.

## Development

### Backend
```bash
cd backend
pip install -r requirements.txt
uvicorn app.main:app --reload
```

```

### Frontend
```bash
cd frontend
npm install
npm run dev
```

## Live Testing (GitHub Webhooks)

Shadow-Auditor includes a built-in **Cloudflare Tunnel** to expose your local backend to the internet, allowing GitHub to send webhooks to your agent.

1. **Start the Stack**:
    ```bash
    docker-compose up
    ```

2. **Get the Public URL**:
    - Look at the logs for the `tunnel` service.
    - Find the line that says: `+ Your quick tunnel has been created! Visit it at https://<random-id>.trycloudflare.com`
    - Copy that URL (e.g., `https://crazy-agent-test.trycloudflare.com`).

3. **Configure GitHub**:
    - Go to your Repository -> **Settings** -> **Webhooks** -> **Add webhook**.
    - **Payload URL**: Paste your tunnel URL + `/api/v1/webhook/` (e.g., `https://.../api/v1/webhook/`).
    - **Content type**: `application/json`.
    - **Events**: Select "Just the push event".
    - Click **Add webhook**.

4. **Trigger a Scan**:
    - Push a commit to your repository.
    - Watch the **Shadow-Auditor Dashboard** (http://localhost:3000) light up with the live scan!

---
*Built for the 2026 AI Security Era.*
