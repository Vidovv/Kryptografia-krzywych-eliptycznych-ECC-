import base64

import pytest
from cryptography.exceptions import InvalidTag

from encryption import encrypt_message, decrypt_message
from key_generator import generate_keys


def test_tampered_salt_fails():
    private_key, public_key, *_ = generate_keys()
    encrypted = encrypt_message("Test", public_key)

    salt = bytearray(base64.b64decode(encrypted["salt"]))
    salt[0] ^= 1
    encrypted["salt"] = base64.b64encode(salt).decode("ascii")

    with pytest.raises(InvalidTag):
        decrypt_message(encrypted, private_key)