import sys, unittest, json
from pathlib import Path
from unittest.mock import patch, MagicMock
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
import server
GOOD={'reply':'Olá','intent':'greet','visual':{'shape':'sphere','color':'#123456','energy':.3,'rotation':.5}}
class TestServer(unittest.TestCase):
    def test_valid(self): self.assertEqual(server.validate(GOOD),GOOD)
    def test_reject(self):
        for change in [{'energy':True},{'energy':2},{'shape':'bad'},{'color':'bad'},{'rotation':float('nan')}]:
            with self.assertRaises(ValueError):server.validate({**GOOD,'visual':{**GOOD['visual'],**change}})
    def test_payload(self):
        p=server.build_payload({'text':'Oi','history':[{'user':'antes','reply':'Olá','visual':GOOD['visual']}]})
        self.assertEqual([m['role'] for m in p['messages']],['system','user','assistant','user']);self.assertFalse(p['stream']);self.assertEqual(p['format'],server.SCHEMA)
    def test_input(self):
        for data in [{'text':''},{'text':'a'*501},{'text':'oi','history':[{}]*5}]:
            with self.assertRaises(ValueError):server.build_payload(data)
    @patch('server.urlopen')
    def test_model_adapter(self,mock):
        response=MagicMock();response.read.return_value=json.dumps({'message':{'content':json.dumps(GOOD)}}).encode();mock.return_value.__enter__.return_value=response
        self.assertEqual(server.ask_model(server.build_payload({'text':'Oi'})),GOOD)
if __name__=='__main__':unittest.main()
