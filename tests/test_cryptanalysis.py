"""Sprawdzenie nowych trzech demonstracji i podłączenia frontendowego."""
from fastapi.testclient import TestClient
from api import app
from cryptanalysis.pollard_rho import solve as rho
from cryptanalysis.pohlig_hellman import solve as pohlig
from cryptanalysis.timing_attack import run as timing

client = TestClient(app)


def test_rho_every_toy_key():
    for key in range(1, 19):
        data = rho(key)
        assert data['recovered'] == key
        assert data['verified']
        assert data['trace'][-1]['collision']
        assert data['trace'][-1]['tortoise'] == data['trace'][-1]['hare']


def test_pohlig_every_toy_key():
    for key in range(1, 42):
        data = pohlig(key)
        assert data['recovered'] == key
        assert data['verified']
        assert [f['modulus'] for f in data['factors']] == [2, 3, 7]
        for f in data['factors']:
            assert f['residue'] == key % f['modulus']
            assert f['candidates'][-1]['match']


def test_timing_explains_operations():
    data = timing(13, 20)
    assert [row['bit'] for row in data['operations']] == [1, 0, 1, 1]
    assert data['branchy'] == {'doubles': 4, 'adds': 3}
    assert data['regular'] == {'doubles': 4, 'adds': 4}
    assert all(len(m['samples']) == 20 for m in data['measurements'])
    assert data['warning']


def test_endpoints_and_assets():
    assert 'data-tab="cryptanalysis"' in client.get('/').text
    for path in ('/assets/cryptanalysis.js', '/assets/cryptanalysis.css', '/cryptanalysis/curves'):
        assert client.get(path).status_code == 200
    for name,key in [('pollard-rho', 7), ('pohlig-hellman', 17), ('timing', 13)]:
        response=client.post('/cryptanalysis/'+name, json={'secret':key, 'repetitions':20})
        assert response.status_code == 200
        assert response.json()['algorithm']


def test_reject_out_of_range_keys_and_repetitions():
    for name in ('pollard-rho', 'pohlig-hellman', 'timing'):
        for bad in (-1, 0, 42, 1000000):
            assert client.post('/cryptanalysis/'+name, json={'secret':bad}).status_code in (400, 422)
    assert client.post('/cryptanalysis/timing',json={'secret':5,'repetitions':500}).status_code == 422
