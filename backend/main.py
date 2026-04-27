from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from services.football_api import (
    get_standings,
    get_top_scorers,
    get_fixtures,
    get_team_statistics,
    get_headtohead  
)

app = FastAPI(title="Análisis Deportivo API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def root():
    return {"status": "ok", "message": "API Análisis Deportivo funcionando ✅"}

@app.get("/api/standings")
async def standings():
    """Tabla de clasificación"""
    try:
        data = await get_standings()
        return data
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/fixtures")
async def fixtures():
    """Próximos partidos"""
    try:
        data = await get_fixtures()
        return data
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/topscorers")
async def topscorers():
    """Máximos goleadores"""
    try:
        data = await get_top_scorers()
        return data
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/team/{team_id}")
async def team_stats(team_id: int):
    """Estadísticas de un equipo"""
    try:
        data = await get_team_statistics(team_id)
        return data
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
    
# Agrega este nuevo endpoint al final
@app.get("/api/headtohead/{team1}/{team2}")
async def headtohead(team1: int, team2: int):
    """Historial entre dos equipos"""
    try:
        data = await get_headtohead(team1, team2)
        return data
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))