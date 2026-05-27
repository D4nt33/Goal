from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from database import get_db
from auth import hash_password, verify_password, create_token, get_current_user
import models, schemas

router = APIRouter(prefix="/api/auth", tags=["auth"])

# ── Registro ──────────────────────────────────────
@router.post("/register", response_model=schemas.Token)
def register(data: schemas.UserCreate, db: Session = Depends(get_db)):
    existing = db.query(models.User).filter(models.User.email == data.email).first()
    if existing:
        raise HTTPException(status_code=400, detail="El email ya está registrado")

    user = models.User(
        nombre        = data.nombre,
        email         = data.email,
        password_hash = hash_password(data.password)
    )
    db.add(user)
    db.commit()
    db.refresh(user)

    token = create_token({"user_id": user.id, "email": user.email})
    return {"access_token": token, "token_type": "bearer", "user": user}

# ── Login ─────────────────────────────────────────
@router.post("/login", response_model=schemas.Token)
def login(data: schemas.UserLogin, db: Session = Depends(get_db)):
    user = db.query(models.User).filter(models.User.email == data.email).first()
    if not user or not verify_password(data.password, user.password_hash):
        raise HTTPException(status_code=401, detail="Credenciales incorrectas")

    token = create_token({"user_id": user.id, "email": user.email})
    return {"access_token": token, "token_type": "bearer", "user": user}

# ── Perfil ────────────────────────────────────────
@router.get("/me", response_model=schemas.UserOut)
def get_me(current_user: models.User = Depends(get_current_user)):
    return current_user

# ── Favoritos: listar ─────────────────────────────
@router.get("/favoritos", response_model=list[schemas.FavoritoOut])
def get_favoritos(
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    return db.query(models.EquipoFavorito).filter(
        models.EquipoFavorito.user_id == current_user.id
    ).all()

# ── Favoritos: agregar ────────────────────────────
@router.post("/favoritos", response_model=schemas.FavoritoOut)
def add_favorito(
    data: schemas.FavoritoCreate,
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    exists = db.query(models.EquipoFavorito).filter(
        models.EquipoFavorito.user_id  == current_user.id,
        models.EquipoFavorito.team_id  == data.team_id
    ).first()
    if exists:
        raise HTTPException(status_code=400, detail="Ya está en favoritos")

    fav = models.EquipoFavorito(
        user_id   = current_user.id,
        team_id   = data.team_id,
        team_name = data.team_name,
        team_logo = data.team_logo
    )
    db.add(fav)
    db.commit()
    db.refresh(fav)
    return fav

# ── Favoritos: eliminar ───────────────────────────
@router.delete("/favoritos/{team_id}")
def remove_favorito(
    team_id: int,
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    fav = db.query(models.EquipoFavorito).filter(
        models.EquipoFavorito.user_id == current_user.id,
        models.EquipoFavorito.team_id == team_id
    ).first()
    if not fav:
        raise HTTPException(status_code=404, detail="Favorito no encontrado")

    db.delete(fav)
    db.commit()
    return {"message": f"{fav.team_name} eliminado de favoritos"}

# ── Búsquedas: guardar ────────────────────────────────
@router.post("/busquedas")
def add_busqueda(
    data: dict,
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    query = data.get("query", "").strip()
    if not query:
        raise HTTPException(status_code=400, detail="La búsqueda no puede estar vacía")

    # Evitar duplicados consecutivos
    ultima = db.query(models.BusquedaReciente).filter(
        models.BusquedaReciente.user_id == current_user.id
    ).order_by(models.BusquedaReciente.created_at.desc()).first()

    if ultima and ultima.query.lower() == query.lower():
        return {"message": "Búsqueda ya registrada"}

    busqueda = models.BusquedaReciente(
        user_id = current_user.id,
        query   = query
    )
    db.add(busqueda)
    db.commit()
    db.refresh(busqueda)
    return busqueda

# ── Búsquedas: listar ─────────────────────────────────
@router.get("/busquedas")
def get_busquedas(
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    busquedas = db.query(models.BusquedaReciente).filter(
        models.BusquedaReciente.user_id == current_user.id
    ).order_by(
        models.BusquedaReciente.created_at.desc()
    ).limit(10).all()
    return busquedas

# ── Búsquedas: limpiar historial ──────────────────────
@router.delete("/busquedas")
def clear_busquedas(
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    db.query(models.BusquedaReciente).filter(
        models.BusquedaReciente.user_id == current_user.id
    ).delete()
    db.commit()
    return {"message": "Historial limpiado correctamente"}