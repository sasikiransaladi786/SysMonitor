from fastapi.testclient import TestClient
from backend import main

def test_api(tmp_path,monkeypatch):
    monkeypatch.setattr(main,'DB',tmp_path/'test.db')
    with TestClient(main.app) as c:
        o=c.get('/api/overview').json()
        assert all(0<=o[k]<=100 for k in ('cpu','ram','disk'))
        assert c.get('/api/history').status_code==200
        assert isinstance(c.get('/api/processes').json(),list)
        assert len(c.get('/api/services').json())==3
        assert 'ts,cpu,ram,disk,rx,tx' in c.get('/api/report.csv').text
        assert 'exit_code' in c.post('/api/health-check').json()
