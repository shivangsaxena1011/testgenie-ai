import uvicorn
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from database import init_db
from config import settings
from routers import stream, projects, export

app = FastAPI(
    title="TestGenie AI Backend",
    description="Multi-Agent streaming test case generation engine",
    version="1.0.0"
)

# Set up CORS middleware to allow calls from Next.js (usually localhost:3000 or localhost:3001)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allow all origins for local hackathon development
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register routers
app.include_router(stream.router)
app.include_router(projects.router)
app.include_router(export.router)

# Initialize Database on startup
@app.on_event("startup")
def startup_event():
    init_db()
    print("Database tables initialized successfully.")

@app.get("/")
def read_root():
    return {
        "status": "healthy",
        "app": "TestGenie AI Backend API",
        "version": "1.0.0",
        "gemini_enabled": bool(settings.GEMINI_API_KEY)
    }

if __name__ == "__main__":
    uvicorn.run(
        "main:app", 
        host=settings.HOST, 
        port=settings.PORT, 
        reload=True
    )
