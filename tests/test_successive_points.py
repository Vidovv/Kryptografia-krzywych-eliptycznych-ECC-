from fastapi.testclient import TestClient
from api import app

client = TestClient(app)


def test_successive_explains_five_p():
    response = client.post('/education/points/successive', json={
        'a': 2, 'b': 2, 'p': 17, 'point': {'x': 5, 'y': 1}, 'count': 5
    })
    assert response.status_code == 200, response.text
    steps = response.json()['steps']
    assert [(s['result']['x'], s['result']['y']) for s in steps] == [
        ('5','1'),('6','3'),('10','6'),('3','1'),('9','16')]
    assert steps[4]['lambda'] == 0
    assert steps[4]['x3'] == 9 and steps[4]['y3'] == 16
    assert steps[1]['operation'] == 'doubling'


def test_successive_reaches_infinity_at_19_p_if_supported():
    r = client.post('/education/points/successive', json={'count': 18})
    assert r.status_code == 200
    assert r.json()['steps'][-1]['result'] == {'infinity':False,'x':'5','y':'16'}


def test_successive_rejects_out_of_range():
    assert client.post('/education/points/successive', json={'count': 100}).status_code == 422
