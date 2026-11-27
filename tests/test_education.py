from fastapi import FastAPI
from fastapi.testclient import TestClient
from education.routes import router

app = FastAPI()
app.include_router(router)
client = TestClient(app)


def post(path, payload=None):
    res = client.post('/education'+path, json=payload or {})
    assert res.status_code == 200, res.text
    return res.json()


def test_lessons():
    assert len(client.get('/education/lessons').json()['lessons']) == 7


def test_curve():
    out=post('/curve/points')
    assert out['group_order']==19
    assert len(out['points'])==18


def test_modulo():
    out=post('/modulo')
    assert out['remainder']==6
    assert out['inverse']==6


def test_points():
    assert post('/points/check')['on_curve']
    add=post('/points/add')
    assert add['result']=={'infinity':False,'x':'10','y':'6'}
    doubled=post('/points/double')
    assert doubled['result']=={'infinity':False,'x':'6','y':'3'}
    multiplied=post('/points/multiply', {'scalar':13})
    assert len(multiplied['steps'])==4
    assert multiplied['result']['infinity'] is False


def test_keys_and_ecdh():
    assert post('/keys/demo')['public_point']=={'infinity':False,'x':'9','y':'16'}
    assert post('/ecdh/demo')['same_shared_point']


def test_encryption_and_serialization():
    assert len(client.get('/education/encryption/process').json()['steps'])==5
    encoded=post('/serialization/demo')
    assert encoded['compressed']['bytes']==33
    assert encoded['uncompressed']['bytes']==65
    for name in ('compressed','uncompressed'):
        decoded=post('/serialization/deserialize', {'hex_point':encoded[name]['hex']})
        assert decoded['point']==encoded['point']


def test_invalid_points_and_curve():
    assert client.post('/education/points/add',json={'point':{'x':1,'y':1}}).status_code==422
    assert client.post('/education/curve/points',json={'p':15}).status_code==422
    assert client.post('/education/serialization/deserialize',json={'hex_point':'04'}).status_code==422

def test_lessons_content_and_quizzes():
    ids=[item['id'] for item in client.get('/education/lessons').json()['lessons']]
    for key in ids:
        r=client.get('/education/lessons/'+key)
        assert r.status_code==200
        assert r.json()['intro']
        assert 'correct_index' not in r.json()['quiz']
        feedback=client.post('/education/lessons/'+key+'/quiz',json={'answer_index':0})
        assert feedback.status_code==200
        assert 'correct' in feedback.json()
