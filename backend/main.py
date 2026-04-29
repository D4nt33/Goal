from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from database import engine, Base
from routers.users import router as users_router
from services.football_api import (
    get_standings, get_top_scorers,
    get_fixtures, get_team_statistics, get_headtohead
)
import models

# Crea las tablas en la BD automáticamente
Base.metadata.create_all(bind=engine)

app = FastAPI(title="Análisis Deportivo API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Rutas de autenticación y favoritos
app.include_router(users_router)

@app.get("/")
def root():
    return {"status": "ok", "message": "API Análisis Deportivo ✅"}

@app.get("/api/standings")
async def standings():
    try:
        return await get_standings()
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/fixtures")
async def fixtures():
    try:
        return await get_fixtures()
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/topscorers")
async def topscorers():
    try:
        return await get_top_scorers()
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/team/{team_id}")
async def team_stats(team_id: int):
    try:
        return await get_team_statistics(team_id)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/headtohead/{team1}/{team2}")
async def headtohead(team1: int, team2: int):
    try:
        return await get_headtohead(team1, team2)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))