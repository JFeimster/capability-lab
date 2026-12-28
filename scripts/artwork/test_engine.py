import io, tempfile, unittest, json, subprocess, hashlib, os, shutil
from unittest import mock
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
class ReleaseTests(unittest.TestCase):
 def git(self,root,*args):
  return subprocess.check_output(['git',*args],cwd=root,text=True,stderr=subprocess.DEVNULL).strip()
 def repositories(self,t):
  root=Path(t); remote=root/'remote.git'; subprocess.run(['git','init','--bare',str(remote)],check=True,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
  a=root/'a';subprocess.run(['git','clone',str(remote),str(a)],check=True,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
  self.git(a,'config','user.email','test@example.com');self.git(a,'config','user.name','Test');self.git(a,'checkout','-b','main')
  (a/'file').write_text('one');self.git(a,'add','file');self.git(a,'commit','-m','one');self.git(a,'push','-u','origin','main')
  b=root/'b';subprocess.run(['git','clone','-b','main',str(remote),str(b)],check=True,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
  self.git(b,'config','user.email','test@example.com');self.git(b,'config','user.name','Test')
  return a,b
 def test_fast_forward_and_dirty_and_divergence(self):
  with tempfile.TemporaryDirectory() as t:
   a,b=self.repositories(t);(b/'file').write_text('two');self.git(b,'commit','-am','two');self.git(b,'push')
   e.prepare(a);self.assertEqual(self.git(a,'rev-parse','HEAD'),self.git(b,'rev-parse','HEAD'))
   (a/'file').write_text('dirty')
   with self.assertRaisesRegex(ValueError,'Unexpected local changes'):e.prepare(a)
   self.git(a,'checkout','--','file');(a/'file').write_text('local');self.git(a,'commit','-am','local')
   (b/'file').write_text('remote');self.git(b,'commit','-am','remote');self.git(b,'push')
   with self.assertRaisesRegex(ValueError,'divergent'):e.prepare(a)
 def test_pending_is_bounded(self):
  with mock.patch.object(e,'deployment_ready',return_value=False):
   with self.assertRaises(e.DeploymentPending):e.wait_deployment(Path('.'),'a'*40,timeout=0)
 def test_ready_404_is_failure(self):
  from urllib.error import HTTPError
  with mock.patch('urllib.request.urlopen',side_effect=HTTPError('https://example.com',404,'missing',{},None)):
   with self.assertRaises(HTTPError):e.live({'imageUrl':'https://example.com','sha256':'x'})
 def test_binary_mismatch(self):
  f=io.BytesIO();Image.new('RGB',(800,500),'green').save(f,'WEBP');b=f.getvalue()
  with self.assertRaisesRegex(ValueError,'integrity'):e.verify_bytes({'resourceSlug':'x','width':800,'height':500,'bytes':len(b),'sha256':'0'*64},b)
 def test_stale_checkpoint_rejected(self):
  with mock.patch.object(e,'identity',return_value='repo'),mock.patch.object(e,'git',return_value='new'),mock.patch.object(e,'fingerprint',return_value='hash'):
   with self.assertRaisesRegex(ValueError,'Stale checkpoint'):e.reconcile(Path('.'),Path('.'),{'version':1,'cap':'repo','dft':'repo','cap_sha':'old','dft_sha':'new','fingerprint':'hash'})
 def test_associations_checked_before_writes(self):
  a={'assets':[{'resourceSlug':'a','kitId':'k','kitNumber':'01','resourceType':'playbook','imageUrl':'url','alt':'alt'},{'resourceSlug':'missing'}]}
  with mock.patch.object(e,'manifest',return_value=a),mock.patch.object(e,'mapping',return_value={'a':(Path('a'),{'media':{}},'k','01','playbook')}),mock.patch.object(e,'write') as write:
   with self.assertRaisesRegex(ValueError,'Missing resource association'):e.sync(Path('.'),Path('.'))
   write.assert_not_called()
 def test_unchanged_consumer_is_not_rewritten(self):
  p=Path('x');r={'media':{'thumbnailUrl':'url','imageAlt':'alt'}}
  with mock.patch.object(e,'association_plan',return_value=[(p,r,r)]),mock.patch.object(e,'write') as write,mock.patch.object(e,'run'):
   e.sync(Path('.'),Path('.'));write.assert_not_called()
 def test_matching_deployment_and_pending_alias(self):
  status={'statuses':[{'context':'Vercel','state':'success','target_url':'https://vercel.com/team/project/abc123'}]}
  ready={'id':'dpl_abc123','readyState':'READY','target':'production','aliases':['capabilitylab.vercel.app']}
  with mock.patch.object(e.shutil,'which',return_value='vercel'),mock.patch.object(e.subprocess,'check_output',side_effect=[json.dumps(status),json.dumps(ready)]):
   self.assertTrue(e.deployment_ready(Path('.'),'a'*40))
  ready['id']='dpl_old'
  with mock.patch.object(e.shutil,'which',return_value='vercel'),mock.patch.object(e.subprocess,'check_output',side_effect=[json.dumps(status),json.dumps(ready)]):
   self.assertFalse(e.deployment_ready(Path('.'),'a'*40))
 @unittest.skipUnless(os.name=='nt' and shutil.which('powershell'),'PowerShell on Windows required')
 def test_powershell_arguments_and_status(self):
  script=Path(__file__).resolve().parents[2]/'Process-Artwork.ps1'
  with tempfile.TemporaryDirectory() as t:
   temp=Path(t);(temp/'python.cmd').write_text('@echo off\r\necho %* > "%ARTWORK_TEST_ARGS%"\r\nexit /b %ARTWORK_TEST_CODE%\r\n')
   env=dict(os.environ,PATH=str(temp)+os.pathsep+os.environ['PATH'],ARTWORK_TEST_ARGS=str(temp/'args.txt'),ARTWORK_TEST_CODE='2')
   result=subprocess.run(['powershell','-NoProfile','-ExecutionPolicy','Bypass','-File',str(script),'-Release','-Resume','-ToolsRoot',str(temp)],env=env,capture_output=True,text=True)
   self.assertEqual(result.returncode,2,result.stderr);args=(temp/'args.txt').read_text();self.assertIn('release',args);self.assertIn('--resume',args)
   env['ARTWORK_TEST_CODE']='1';result=subprocess.run(['powershell','-NoProfile','-ExecutionPolicy','Bypass','-File',str(script),'-Release'],env=env,capture_output=True,text=True);self.assertEqual(result.returncode,1)
 def test_interrupted_consumer_edits_are_reconciled(self):
  with tempfile.TemporaryDirectory() as t:
   cap,dft=self.repositories(t);p=dft/'resources'/'demo'/'resource.json';base={'slug':'demo','media':{'thumbnailUrl':'old','imageAlt':'old'},'name':'Demo'};e.write(p,base);self.git(dft,'add','resources');self.git(dft,'commit','-m','resource');self.git(dft,'push')
   new=json.loads(json.dumps(base));new['media'].update(thumbnailUrl='new',imageAlt='new');e.write(p,new)
   cp={'version':1,'cap':'repo','dft':'repo','cap_sha':'current','dft_sha':'current','fingerprint':'hash'}
   original_git=e.git
   with mock.patch.object(e,'identity',return_value='repo'),mock.patch.object(e,'git',side_effect=lambda root,*a: 'current' if a==('rev-parse','HEAD') else original_git(root,*a)),mock.patch.object(e,'fingerprint',return_value='hash'),mock.patch.object(e,'association_plan',return_value=[(p,new,new)]):
    e.reconcile(cap,dft,cp)
    new['name']='unexpected';e.write(p,new)
    with self.assertRaisesRegex(ValueError,'Unexpected consumer edit'):e.reconcile(cap,dft,cp)
 def test_reconcile_realistic_utf8_resource_and_reject_unexpected_edits(self):
  with tempfile.TemporaryDirectory() as t:
   cap,dft=self.repositories(t);slug='ai-assisted-agency-quality-control-checklist';p=dft/'resources'/slug/'resource.json'
   base={'schemaVersion':'1.0','id':slug,'slug':slug,'name':'AI-Assisted Agency Quality Control Implementation Checklist','aliases':[],'shortDescription':'Review rubrics and correction loops.','category':'AI & Automation','resourceType':'Checklist','audiences':['Agency Owner','Founder / Operator'],'tags':['capital stack operator series','synthetic pilot'],'publishing':{'status':'Published','visibility':'Public','sortPriority':221,'launchReady':True},'access':{'model':'Free','gating':{'provider':None,'fields':[]}},'delivery':{'options':[{'type':'PDF','url':'https://capabilitylab.vercel.app/downloads/playbooks/agency-quality/implementation-checklist.pdf','primary':True}]},'source':{'googleDrive':[{'label':'03 — Agency Quality','id':'synthetic-id'}]},'media':{'screenshots':[]},'details':{'summary':'Review — then approve.'}}
   e.write(p,base);self.git(dft,'add','resources');self.git(dft,'commit','-m','resource');self.git(dft,'push')
   updated=json.loads(json.dumps(base));updated['media'].update(thumbnailUrl='https://example.test/image.webp',imageAlt='Quality — checklist');e.write(p,updated)
   cp={'version':1,'cap':'repo','dft':'repo','cap_sha':'current','dft_sha':'current','fingerprint':'hash'};original_git=e.git;check_output=subprocess.check_output
   def windows_default(*args,**kwargs):
    if kwargs.get('text') and 'encoding' not in kwargs:kwargs['encoding']='cp1252'
    return check_output(*args,**kwargs)
   with mock.patch.object(e,'identity',return_value='repo'),mock.patch.object(e,'git',side_effect=lambda root,*a: 'current' if a==('rev-parse','HEAD') else original_git(root,*a)),mock.patch.object(e,'fingerprint',return_value='hash'),mock.patch.object(e,'association_plan',return_value=[(p,updated,updated)]),mock.patch.object(e.subprocess,'check_output',side_effect=windows_default):
    e.reconcile(cap,dft,cp)
    updated['source']['googleDrive'][0]['label']='unapproved edit';e.write(p,updated)
    with self.assertRaisesRegex(ValueError,'Unexpected consumer edit'):e.reconcile(cap,dft,cp)
 def test_ready_asset_failure_never_syncs(self):
  with tempfile.TemporaryDirectory() as t:
   root=Path(t);cp={'cap_sha':'abc','dft_sha':'abc','stages':['canonical-pushed']};path=root/'checkpoint';e.write(path,cp)
   with mock.patch.object(e,'checkpoint_path',return_value=path),mock.patch.object(e,'prepare'),mock.patch.object(e,'run'),mock.patch.object(e,'git',side_effect=lambda root,*args: '' if args and args[0]=='status' else 'abc'),mock.patch.object(e,'reconcile'),mock.patch.object(e,'wait_deployment'),mock.patch.object(e,'manifest',return_value={'assets':[{}]}),mock.patch.object(e,'live',side_effect=ValueError('404')),mock.patch.object(e,'sync') as sync:
    with self.assertRaisesRegex(ValueError,'404'):e.release(root,root,True)
    sync.assert_not_called();self.assertTrue(path.exists())
 def test_resume_committed_consumer_tree(self):
  with tempfile.TemporaryDirectory() as t:
   root=Path(t);path=root/'checkpoint';cp={'version':1,'cap':'repo','dft':'repo','cap_sha':'capsha','dft_sha':'parent','fingerprint':'hash','stages':['canonical-pushed','assets-verified'],'consumer_tree':'tree'};e.write(path,cp)
   def fake_git(repo,*args):
    return {('rev-parse','HEAD'):'child',('rev-parse','HEAD^'):'parent',('rev-parse','HEAD^{tree}'):'tree',('rev-parse','origin/main'):'child'}.get(args,'')
   with mock.patch.object(e,'checkpoint_path',return_value=path),mock.patch.object(e,'prepare'),mock.patch.object(e,'run'),mock.patch.object(e,'git',side_effect=fake_git),mock.patch.object(e,'clean',return_value=True),mock.patch.object(e,'identity',return_value='repo'),mock.patch.object(e,'fingerprint',return_value='hash'),mock.patch.object(e,'association_plan'),mock.patch.object(e,'wait_deployment'),mock.patch.object(e,'manifest',return_value={'assets':[]}),mock.patch.object(e,'sync') as sync:
    cp['cap_sha']='child';e.write(path,cp);e.release(root,root,True);sync.assert_not_called();self.assertFalse(path.exists())
 def test_resume_rechecks_then_continues(self):
  with tempfile.TemporaryDirectory() as t:
   cap=Path(t)/'cap';dft=Path(t)/'dft';cap.mkdir();dft.mkdir();cp={'cap_sha':'abc','dft_sha':'abc','stages':['canonical-pushed']};path=Path(t)/'checkpoint';e.write(path,cp)
   with mock.patch.object(e,'checkpoint_path',return_value=path),mock.patch.object(e,'prepare'),mock.patch.object(e,'run'),mock.patch.object(e,'git',side_effect=lambda root,*args: '' if args and args[0]=='status' else 'abc'),mock.patch.object(e,'reconcile') as reconcile,mock.patch.object(e,'wait_deployment'),mock.patch.object(e,'manifest',return_value={'assets':[]}),mock.patch.object(e,'sync') as sync,mock.patch.object(e,'commit'),mock.patch.object(e,'process') as process:
    e.release(cap,dft,True);self.assertEqual(reconcile.call_count,2);sync.assert_called_once();process.assert_not_called();self.assertFalse(path.exists())
if __name__=='__main__':unittest.main()
