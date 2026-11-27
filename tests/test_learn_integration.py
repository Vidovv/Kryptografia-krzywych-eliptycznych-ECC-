from pathlib import Path
from fastapi.testclient import TestClient
from api import app

ROOT = Path(__file__).resolve().parents[1]
client = TestClient(app)


def test_learn_assets_and_endpoints():
    for path in ('/', '/assets/learn.js', '/assets/learn.visuals.js', '/assets/learn.css'):
        response = client.get(path)
        assert response.status_code == 200, (path, response.text[:200])
    js = client.get('/assets/learn.js').text
    assert 'function createSerializationLab()' in js
    assert 'createSerializationLab' in js
    lessons = client.get('/education/lessons')
    assert lessons.status_code == 200
    assert len(lessons.json()['lessons']) == 7
    for lesson in lessons.json()['lessons']:
        assert client.get('/education/lessons/'+lesson['id']).status_code == 200


def test_encryption_simulation_and_serialization():
    demo = client.post('/education/encryption/simulate', json={
        'receiver_private': 7, 'ephemeral_private': 5, 'message': 'Test ECC'
    })
    assert demo.status_code == 200, demo.text
    assert demo.json()['decryption']['plaintext'] == 'Test ECC'
    serialized = client.post('/education/serialization/demo', json={'scalar': 5})
    assert serialized.status_code == 200, serialized.text
    raw = serialized.json()['compressed']['hex']
    restored = client.post('/education/serialization/deserialize', json={'hex_point': raw})
    assert restored.status_code == 200, restored.text
    assert restored.json()['point'] == serialized.json()['point']


def test_legacy_file_upload_route_is_available():
    paths = {
        route.path
        for route in app.routes
        if hasattr(route, "path")
    }
    assert '/files/encrypt' in paths
    assert '/files/decrypt' in paths
