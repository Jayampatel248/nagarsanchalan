from app.main import app

# Entry point for ASGI servers (e.g. uvicorn main:app)
if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)

