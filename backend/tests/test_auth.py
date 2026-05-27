import pytest
from auth import (
    hash_password, verify_password,
    create_token, decode_token
)

class TestHashPassword:
    def test_hash_es_diferente_al_original(self):
        hashed = hash_password("mi_contrasena")
        assert hashed != "mi_contrasena"

    def test_hash_tiene_formato_bcrypt(self):
        hashed = hash_password("mi_contrasena")
        assert hashed.startswith("$2b$")

    def test_dos_hashes_del_mismo_texto_son_distintos(self):
        """bcrypt usa salt aleatorio — nunca deben ser iguales"""
        hash1 = hash_password("misma_clave")
        hash2 = hash_password("misma_clave")
        assert hash1 != hash2

class TestVerifyPassword:
    def test_contrasena_correcta_retorna_true(self):
        hashed = hash_password("clave123")
        assert verify_password("clave123", hashed) is True

    def test_contrasena_incorrecta_retorna_false(self):
        hashed = hash_password("clave123")
        assert verify_password("clave_INCORRECTA", hashed) is False

    def test_contrasena_vacia_retorna_false(self):
        hashed = hash_password("clave123")
        assert verify_password("", hashed) is False

class TestJWT:
    def test_create_token_genera_string(self):
        token = create_token({"user_id": 1, "email": "test@test.com"})
        assert isinstance(token, str)
        assert len(token) > 10

    def test_decode_token_retorna_datos_correctos(self):
        token = create_token({"user_id": 5, "email": "test@test.com"})
        payload = decode_token(token)
        assert payload["user_id"] == 5
        assert payload["email"] == "test@test.com"

    def test_token_invalido_retorna_none(self):
        resultado = decode_token("token.invalido.aqui")
        assert resultado is None

    def test_token_vacio_retorna_none(self):
        resultado = decode_token("")
        assert resultado is None