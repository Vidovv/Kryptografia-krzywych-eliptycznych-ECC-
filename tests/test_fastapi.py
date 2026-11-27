from fastapi.testclient import TestClient
from api import app
from key_generator import generate_keys

client = TestClient(app)

def test_api_generate_and_verify_keys():
    res = client.post("/keys/generate", json={"password": "secret123"})
    assert res.status_code == 200
    payload = res.json()
    assert "private_key_pem" in payload
    assert "public_key_pem" in payload

    verify_res = client.post("/keys/verify", json={
        "private_key_pem": payload["private_key_pem"],
        "public_key_pem": payload["public_key_pem"],
        "password": "secret123",
    })
    assert verify_res.status_code == 200
    assert verify_res.json()["valid"] is True

def test_api_encrypt_decrypt_round_trip():
    password = "test-password"

    generated = client.post(
        "/keys/generate",
        json={"password": password},
    )
    assert generated.status_code == 200
    keys = generated.json()

    encrypted_response = client.post(
        "/encrypt",
        json={
            "public_key_pem": keys["public_key_pem"],
            "message": "Test wiadomości ECC 🔐",
        },
    )
    assert encrypted_response.status_code == 200

    decrypted_response = client.post(
        "/decrypt",
        json={
            "private_key_pem": keys["private_key_pem"],
            "password": password,
            "encrypted": encrypted_response.json(),
        },
    )

    assert decrypted_response.status_code == 200
    assert decrypted_response.json()["message"] == "Test wiadomości ECC 🔐"