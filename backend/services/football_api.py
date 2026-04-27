import httpx
import os
from dotenv import load_dotenv

load_dotenv()

API_KEY = os.getenv("API_FOOTBALL_KEY")
BASE_URL = os.getenv("API_FOOTBALL_URL")
LEAGUE_ID = int(os.getenv("LEAGUE_ID", 140))
SEASON = int(os.getenv("SEASON", 2024))

HEADERS = {
    "x-apisports-key": API_KEY
}

async def get_standings():
    """Obtiene la tabla de clasificación"""
    async with httpx.AsyncClient() as client:
        response = await client.get(
            f"{BASE_URL}/standings",
            headers=HEADERS,
            params={"league": LEAGUE_ID, "season": SEASON}
        )
        return response.json()

async def get_top_scorers():
    """Obtiene los máximos goleadores (para mejores ataques)"""
    async with httpx.AsyncClient() as client:
        response = await client.get(
            f"{BASE_URL}/players/topscorers",
            headers=HEADERS,
            params={"league": LEAGUE_ID, "season": SEASON}
        )
        return response.json()

async def get_fixtures():
    """Obtiene los próximos partidos"""
    async with httpx.AsyncClient() as client:
        response = await client.get(
            f"{BASE_URL}/fixtures",
            headers=HEADERS,
            params={
                "league": LEAGUE_ID,
                "season": SEASON,
                "next": 10
            }
        )
        return response.json()

async def get_team_statistics(team_id: int):
    """Obtiene estadísticas de un equipo"""
    async with httpx.AsyncClient() as client:
        response = await client.get(
            f"{BASE_URL}/teams/statistics",
            headers=HEADERS,
            params={
                "league": LEAGUE_ID,
                "season": SEASON,
                "team": team_id
            }
        )
        return response.json()
    
async def get_headtohead(team1: int, team2: int):
    """Obtiene historial de enfrentamientos entre dos equipos"""
    async with httpx.AsyncClient() as client:
        response = await client.get(
            f"{BASE_URL}/fixtures/headtohead",
            headers=HEADERS,
            params={"h2h": f"{team1}-{team2}", "last": 6}
        )
        return response.json()