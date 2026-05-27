import pytest

class TestRegistro:
    def test_registro_exitoso(self, client):
        res = client.post("/api/auth/register", json={
            "nombre": "Josue Cortez",
            "email": "josue@test.com",
            "password": "pass123"
        })
        assert res.status_code == 200
        data = res.json()
        assert "access_token" in data
        assert data["token_type"] == "bearer"
        assert data["user"]["email"] == "josue@test.com"

    def test_registro_email_duplicado_retorna_400(self, client):
        # Primer registro
        client.post("/api/auth/register", json={
            "nombre": "Usuario", "email": "dup@test.com", "password": "pass123"
        })
        # Segundo registro con mismo email
        res = client.post("/api/auth/register", json={
            "nombre": "Otro", "email": "dup@test.com", "password": "pass456"
        })
        assert res.status_code == 400
        assert "registrado" in res.json()["detail"].lower()

    def test_registro_sin_nombre_retorna_error(self, client):
        res = client.post("/api/auth/register", json={
            "email": "sin_nombre@test.com", "password": "pass123"
        })
        assert res.status_code == 422  # Validation error

class TestLogin:
    def test_login_exitoso(self, client, usuario_registrado):
        res = client.post("/api/auth/login", json={
            "email": "prueba@test.com",
            "password": "password123"
        })
        assert res.status_code == 200
        assert "access_token" in res.json()

    def test_login_password_incorrecta_retorna_401(self, client, usuario_registrado):
        res = client.post("/api/auth/login", json={
            "email": "prueba@test.com",
            "password": "password_INCORRECTA"
        })
        assert res.status_code == 401

    def test_login_email_no_existe_retorna_401(self, client):
        res = client.post("/api/auth/login", json={
            "email": "noexiste@test.com",
            "password": "cualquier"
        })
        assert res.status_code == 401

class TestPerfilUsuario:
    def test_get_me_con_token_valido(self, client, usuario_registrado):
        token = usuario_registrado["access_token"]
        res = client.get("/api/auth/me",
            headers={"Authorization": f"Bearer {token}"}
        )
        assert res.status_code == 200
        assert res.json()["email"] == "prueba@test.com"

    def test_get_me_sin_token_retorna_403(self, client):
        res = client.get("/api/auth/me")
        assert res.status_code in [401, 403]