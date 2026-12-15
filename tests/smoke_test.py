import urllib.request, json
def test_health():
    data=json.load(urllib.request.urlopen('http://127.0.0.1:8000/api/health'))
    assert data['status']=='ok'
    assert data['records']>0
if __name__=='__main__':
    test_health()
    print('Backend smoke test passed.')
