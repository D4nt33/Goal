from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, Boolean
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from database import Base

class User(Base):
    __tablename__ = "usuarios"

    id            = Column(Integer, primary_key=True, index=True)
    nombre        = Column(String(100), nullable=False)
    email         = Column(String(150), unique=True, index=True, nullable=False)
    password_hash = Column(String(255), nullable=False)
    is_active     = Column(Boolean, default=True)
    created_at    = Column(DateTime(timezone=True), server_default=func.now())

    favoritos     = relationship("EquipoFavorito", back_populates="usuario", cascade="all, delete")
    busquedas     = relationship("BusquedaReciente", back_populates="usuario", cascade="all, delete")

class EquipoFavorito(Base):
    __tablename__ = "equipos_favoritos"

    id         = Column(Integer, primary_key=True, index=True)
    user_id    = Column(Integer, ForeignKey("usuarios.id"), nullable=False)
    team_id    = Column(Integer, nullable=False)
    team_name  = Column(String(100), nullable=False)
    team_logo  = Column(String(255))
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    usuario    = relationship("User", back_populates="favoritos")

class BusquedaReciente(Base):
    __tablename__ = "busquedas_recientes"

    id         = Column(Integer, primary_key=True, index=True)
    user_id    = Column(Integer, ForeignKey("usuarios.id"), nullable=False)
    query      = Column(String(200), nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    usuario    = relationship("User", back_populates="busquedas")