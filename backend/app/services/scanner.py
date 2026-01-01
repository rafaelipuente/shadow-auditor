import os
import tempfile
import subprocess
import json
import logging
import asyncio

logger = logging.getLogger("uvicorn")

async def run_security_scan(repo_url: str, branch: str) -> dict:
    """
    Clones the repository and runs a default Semgrep scan.
    """
    logger.info(f"Starting scan for {repo_url} on branch {branch}")
    
    with tempfile.TemporaryDirectory() as temp_dir:
        try:
            # 1. Clone the repository
            logger.info("Cloning repository...")
            clone_cmd = ["git", "clone", "--depth", "1", "--branch", branch, repo_url, "."]
            
            # Using asyncio.to_thread to run blocking I/O in a separate thread
            await asyncio.to_thread(subprocess.check_call, clone_cmd, cwd=temp_dir)
            
            # 2. Run Semgrep
            logger.info("Running Semgrep scan...")
            semgrep_cmd = ["semgrep", "--config=p/default", "--json", "."]
            
            # Capture output
            result = await asyncio.to_thread(
                subprocess.run, 
                semgrep_cmd, 
                cwd=temp_dir, 
                capture_output=True, 
                text=True
            )
            
            if result.returncode != 0 and result.stderr:
                 logger.error(f"Semgrep error: {result.stderr}")
            
            # 3. Parse Results
            try:
                scan_data = json.loads(result.stdout)
                return {
                    "status": "success",
                    "repo": repo_url,
                    "branch": branch,
                    "issues": scan_data.get("results", []),
                    "stats": scan_data.get("paths", {})
                }
            except json.JSONDecodeError:
                logger.error("Failed to parse Semgrep output")
                return {"status": "error", "message": "Failed to parse scan results"}

        except subprocess.CalledProcessError as e:
            logger.error(f"Command failed: {e}")
            return {"status": "error", "message": f"Command failed: {str(e)}"}
        except Exception as e:
            logger.error(f"Unexpected error: {e}")
            return {"status": "error", "message": str(e)}
