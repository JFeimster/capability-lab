import io, tempfile, unittest, json
from pathlib import Path
from PIL import Image
import engine as e
class Tests(unittest.TestCase):
 def test_encoding(self):
  with self.assertRaises(ValueError):e.inspect_png(b'not png')
  f=io.BytesIO();Image.new('RGB',(800,500),'green').save(f,'PNG');b=e.encode(e.inspect_png(f.getvalue()));self.assertEqual(b[8:12],b'WEBP')
 def test_fixture(self):
  with tempfile.TemporaryDirectory() as t:
   cap=Path(t)/'cap';dft=Path(t)/'dft';slug='test-playbook';p=dft/'resources'/slug/'resource.json';url='/downloads/playbooks/test/operator-playbook.pdf'
   e.write(p,{'slug':slug,'name':'Test','tags':['capital stack operator series'],'publishing':{'visibility':'Public'},'delivery':{'options':[{'url':e.BASE+url}]},'media':{'screenshots':[]}})
   e.write(cap/'site/data/playbooks.registry.json',{'playbooks':[{'id':'test','implementationKit':{'series':'Capital Stack Operator Series 06','assets':[{'file':'operator-playbook.pdf','path':url}]}}]})
   e.write(cap/'site/data/source-assets.registry.json',{'version':'1.0.0','assets':[]})
   f=cap/'artwork/inbox'/f'{slug}.png';f.parent.mkdir(parents=True);Image.new('RGB',(800,500),'green').save(f)
   e.process(cap,dft,True);self.assertFalse((cap/'site/data/resource-artwork.json').exists());e.process(cap,dft);m=e.manifest(cap);e.process(cap,dft);self.assertEqual(m,e.manifest(cap));self.assertEqual(m['assets'][0]['version'],1)
   f.rename(f.with_name('unknown.png'))
   with self.assertRaises(ValueError):e.process(cap,dft)
if __name__=='__main__':unittest.main()
