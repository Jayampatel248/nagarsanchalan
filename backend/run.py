"""
Convenience launcher to seed database and start FastAPI server.
Usage: python run.py
"""
import sys
import os

# Set standard output to UTF-8 for Windows consoles
if sys.platform == "win32":
    sys.stdout.reconfigure(encoding="utf-8")
    sys.stderr.reconfigure(encoding="utf-8")

import uvicorn
from app.services.seed import seed_database


def main():
    print("=" * 60)
    print("CIVICTRACK - Municipal Fleet Management Platform")
    print("Anand Municipal Corporation | Team ATMIYA | SFIC 2026")
    print("=" * 60)

    try:
        print("\n[1/2] Seeding initial database tables & admin accounts...")
        seed_database()
        print("[OK] Database ready.")
    except Exception as e:
        print(f"[NOTE] Database seed notice: {e}")

    print("\n[2/2] Launching FastAPI server on http://localhost:8000 ...")
    print("API Health: http://localhost:8000/api/health")
    print("Swagger Docs: http://localhost:8000/docs\n")
    uvicorn.run("app.main:app", host="0.0.0.0", port=8000, reload=False)


if __name__ == "__main__":
    main()

