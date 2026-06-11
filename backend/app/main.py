"""
LisGround Backend - FastAPI Application
Renders mathematical functions in 2D and 3D using SymPy and NumPy.
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api import functions

app = FastAPI(
    title="LisGround API",
    description="API for evaluating mathematical functions",
    version="1.0.0",
)

# CORS configuration for frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",  # Vite default
        "http://localhost:3000",  # Alternative port
        "http://127.0.0.1:5173",
        "http://127.0.0.1:3000",
    ],
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allow_headers=["*"],
)

# Include API routers
app.include_router(functions.router, prefix="/api/v1", tags=["functions"])


@app.get("/")
async def root() -> dict[str, str]:
    """Health check endpoint."""
    return {"message": "LisGround API is running"}


@app.get("/health")
async def health_check() -> dict[str, str]:
    """Health status endpoint."""
    return {"status": "healthy"}
