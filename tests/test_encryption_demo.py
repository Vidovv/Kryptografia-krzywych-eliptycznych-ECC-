import pytest
from pydantic import ValidationError
from education.routes import EncryptionDemoInput, simulate_encryption


def test_roundtrip_and_matching_shared_point():
    d = simulate_encryption(EncryptionDemoInput(receiver_private=7, ephemeral_private=5, message='Żółw ECC!'))
    assert d['educational_only'] is True
    assert d['ecdh']['equal'] is True
    assert d['receiver']['shared'] == d['sender']['shared']
    assert d['decryption'] == {'success': True, 'plaintext': 'Żółw ECC!'}
    assert len(bytes.fromhex(d['hkdf']['aes_key_hex'])) == 32
    assert len(bytes.fromhex(d['aes_gcm']['nonce_hex'])) == 12
    assert len(bytes.fromhex(d['hkdf']['salt_hex'])) == 16


def test_different_salt_and_nonce_on_repeat():
    request = EncryptionDemoInput(receiver_private=7, ephemeral_private=5, message='test')
    a, b = simulate_encryption(request), simulate_encryption(request)
    assert a['ecdh']['shared_x_hex'] == b['ecdh']['shared_x_hex']
    assert a['hkdf']['salt_hex'] != b['hkdf']['salt_hex']
    assert a['aes_gcm']['nonce_hex'] != b['aes_gcm']['nonce_hex']
    assert a['aes_gcm']['ciphertext_base64'] != b['aes_gcm']['ciphertext_base64']


@pytest.mark.parametrize('private,ephemeral',[(1,1),(1,18),(18,18),(13,17)])
def test_various_scalars(private, ephemeral):
    d = simulate_encryption(EncryptionDemoInput(receiver_private=private,ephemeral_private=ephemeral,message='x'))
    assert d['decryption']['success']


def test_invalid_scalar_rejected():
    with pytest.raises(ValidationError):
        EncryptionDemoInput(receiver_private=0)
    with pytest.raises(ValidationError):
        EncryptionDemoInput(ephemeral_private=19)
