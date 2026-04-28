# ⚽ Análisis Deportivo

Aplicación web para visualizar estadísticas, predicciones y clasificación
de La Liga española, consumiendo datos en tiempo real de API-Football.

## Arquitectura

Cliente-Servidor de 2 capas:
- **Frontend**: React + Vite (puerto 5173)
- **Backend**: Python + FastAPI (puerto 8000)
- **Datos**: API-Football v3 (plan gratuito, 100 req/día)

## Tecnologías

| Capa | Tecnología |
|------|-----------|
| Frontend | React 18, Vite, Recharts, Axios |
| Backend | Python 3.12+, FastAPI, httpx, uvicorn |
| Datos | API-Football v3 (La Liga, ID: 140) |
| Estilos | CSS Variables con soporte dark/light mode |

## Requisitos previos

- Python 3.12 o superior
- Node.js 20 LTS o superior
- Cuenta gratuita en [api-football.com](https://api-football.com)

## Instalación

### 1. Clonar el repositorio
```bash
git clone <url-del-repo>
cd Goal
```

### 2. Configurar el Backend
```bash
cd backend
python -m venv venv
venv\Scripts\Activate.ps1   # Windows PowerShell
pip install fastapi uvicorn httpx python-dotenv
```

### 3. Variables de entorno
Crea el archivo `backend/.env`:
```env
API_FOOTBALL_KEY=tu_api_key_aqui
API_FOOTBALL_URL=https://v3.football.api-sports.io
LEAGUE_ID=140
SEASON=2025
```

### 4. Configurar el Frontend
```bash
cd ../frontend
npm install
```

## Ejecución

Necesitas **dos terminales abiertas**:

**Terminal 1 — Backend:**
```bash
cd backend
venv\Scripts\Activate.ps1
uvicorn main:app --reload
```

**Terminal 2 — Frontend:**
```bash
cd frontend
npm run dev
```

Abre el navegador en: **http://localhost:5173**

## Endpoints disponibles

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | `/api/standings` | Clasificación de La Liga |
| GET | `/api/fixtures` | Próximos 10 partidos |
| GET | `/api/topscorers` | Máximos goleadores |
| GET | `/api/headtohead/{id1}/{id2}` | Historial entre dos equipos |
| GET | `/api/team/{team_id}` | Estadísticas de un equipo |
| GET | `/docs` | Documentación Swagger automática |

## Funcionalidades

- Dashboard con KPIs, gráfica de barras y pie chart
- Tabla de clasificación con forma reciente de equipos
- Predicciones de próximos partidos con historial H2H
- Mejores ataques y defensas con barras de progreso
- Modo oscuro / modo claro persistente

## Estructura del proyecto