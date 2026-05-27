from pydantic import BaseModel, EmailStr
from datetime import datetime
from typing import Optional, List

# ── Auth ──────────────────────────────────────────
class UserCreate(BaseModel):
    nombre: str
    email: EmailStr
    password: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserOut(BaseModel):
    id: int
    nombre: str
    email: str
    created_at: datetime

    class Config:
        from_attributes = True

class Token(BaseModel):
    access_token: str
    token_type: str
    user: UserOut

# ── Favoritos ─────────────────────────────────────
class FavoritoCreate(BaseModel):
    team_id: int
    team_name: str
    team_logo: Optional[str] = None

class FavoritoOut(BaseModel):
    id: int
    team_id: int
    team_name: str
    team_logo: Optional[str]
    created_at: datetime

    class Config:
        from_attributes = True


class BusquedaOut(BaseModel):
    id: int
    query: str
    created_at: datetime

    class Config:
        from_attributes = True