from pathlib import Path
from fastapi.testclient import TestClient
from api import app

client = TestClient(app)
ROOT = Path(__file__).resolve().parents[1]

def test_all_learn_assets():
    for name in ('learn.js','learn.css','learn.visuals.js','learn.successive.js','learn.advanced.js','script.js','style.css'):
        response = client.get('/assets/'+name)
        assert response.status_code == 200, (name, response.text[:200])

def test_theme_button_and_lessons():
    html = client.get('/').text
    assert 'id="themeToggle"' in html
    assert 'learn.advanced.js' in html
    assert len(client.get('/education/lessons').json()['lessons']) == 7
    assert 'data-theme="dark"' in (ROOT / 'learn.css').read_text(encoding='utf-8')

def test_advanced_lab_endpoints():
    assert client.post('/education/points/successive',json={'count':5}).status_code == 200
    assert client.post('/education/points/multiply',json={'a':2,'b':2,'p':17,'point':{'x':5,'y':1},'scalar':13}).status_code == 200
    assert client.post('/education/ecdh/demo',json={'alice_private':5,'bob_private':7}).status_code == 200
    assert client.post('/education/encryption/simulate',json={'receiver_private':7,'ephemeral_private':5,'message':'Witaj!'}).status_code == 200
