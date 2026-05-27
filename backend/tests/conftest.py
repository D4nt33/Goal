import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from database import Base, get_db
from main import app

# BD en memoria solo para pruebas — no toca la BD real
SQLALCHEMY_TEST_URL = "sqlite:///./test_database.db"

engine_test = create_engine(
    SQLALCHEMY_TEST_URL,
    connect_args={"check_same_thread": False}
)
TestingSessionLocal = sessionmaker(
    autocommit=False, autoflush=False, bind=engine_test
)

# Crear tablas de prueba
Base.metadata.create_all(bind=engine_test)

def override_get_db():
    db = TestingSessionLocal()
    try:
        yield db
    finally:
        db.close()

# Reemplaza la BD real con la BD de prueba
app.dependency_overrides[get_db] = override_get_db

@pytest.fixture
def client():
    """Cliente HTTP para hacer peticiones a la API en pruebas"""
    return TestClient(app)

@pytest.fixture
def usuario_registrado(client):
    """Fixture: crea un usuario de prueba y retorna su token"""
    res = client.post("/api/auth/register", json={
        "nombre": "Usuario Prueba",
        "email": "prueba@test.com",
        "password": "password123"
    })
    return res.json()

@pytest.fixture(autouse=True)
def limpiar_bd():
    """Limpia las tablas antes de cada prueba"""
    yield
    Base.metadata.drop_all(bind=engine_test)
    Base.metadata.create_all(bind=engine_test)