import pytest

class TestFavoritos:
    def test_agregar_favorito_exitoso(self, client, usuario_registrado):
        token = usuario_registrado["access_token"]
        headers = {"Authorization": f"Bearer {token}"}

        res = client.post("/api/auth/favoritos",
            json={"team_id": 529, "team_name": "Barcelona",
                  "team_logo": "https://logo.url/barca.png"},
            headers=headers
        )
        assert res.status_code == 200
        data = res.json()
        assert data["team_id"] == 529
        assert data["team_name"] == "Barcelona"

    def test_favorito_duplicado_retorna_400(self, client, usuario_registrado):
        token = usuario_registrado["access_token"]
        headers = {"Authorization": f"Bearer {token}"}
        payload = {"team_id": 541, "team_name": "Real Madrid"}

        client.post("/api/auth/favoritos", json=payload, headers=headers)
        res = client.post("/api/auth/favoritos", json=payload, headers=headers)

        assert res.status_code == 400

    def test_listar_favoritos(self, client, usuario_registrado):
        token = usuario_registrado["access_token"]
        headers = {"Authorization": f"Bearer {token}"}

        client.post("/api/auth/favoritos",
            json={"team_id": 529, "team_name": "Barcelona"}, headers=headers)
        client.post("/api/auth/favoritos",
            json={"team_id": 541, "team_name": "Real Madrid"}, headers=headers)

        res = client.get("/api/auth/favoritos", headers=headers)
        assert res.status_code == 200
        assert len(res.json()) == 2

    def test_eliminar_favorito_existente(self, client, usuario_registrado):
        token = usuario_registrado["access_token"]
        headers = {"Authorization": f"Bearer {token}"}

        client.post("/api/auth/favoritos",
            json={"team_id": 529, "team_name": "Barcelona"}, headers=headers)

        res = client.delete("/api/auth/favoritos/529", headers=headers)
        assert res.status_code == 200

        # Verificar que ya no está
        lista = client.get("/api/auth/favoritos", headers=headers)
        assert len(lista.json()) == 0

    def test_eliminar_favorito_inexistente_retorna_404(self, client, usuario_registrado):
        token = usuario_registrado["access_token"]
        headers = {"Authorization": f"Bearer {token}"}

        res = client.delete("/api/auth/favoritos/99999", headers=headers)
        assert res.status_code == 404