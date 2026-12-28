"""Capital Stack local artwork ingestion. No network writes except explicit release."""
import argparse, hashlib, io, json, os, re, shutil, subprocess, sys, tempfile, time, urllib.request, urllib.error
from pathlib import Path
from PIL import Image, features
BASE='https://capabilitylab.vercel.app'
ROLES={'operator-playbook.pdf':'playbook','implementation-checklist.pdf':'checklist','pilot-validation-workbook.xlsx':'workbook','evidence-worksheet.csv':'evidence','implementation-planning-brief.md':'planning-brief'}
SLUG=re.compile(r'[a-z0-9]+(?:-[a-z0-9]+)*\Z')
def read(p): return json.loads(p.read_text(encoding='utf-8-sig'))
def write(p,data):
    raw=(json.dumps(data,indent=2,ensure_ascii=False)+'\n').encode(); atomic(p,raw)
def atomic(p,b):
    if p.exists() and p.read_bytes()==b:return
    p.parent.mkdir(parents=True,exist_ok=True)
    with tempfile.NamedTemporaryFile(dir=p.parent,delete=False) as f: f.write(b); n=f.name
    try: os.replace(n,p)
    finally:
        if os.path.exists(n):os.unlink(n)
def sha(b):return hashlib.sha256(b).hexdigest()
def run(root,*args):
    print('+',*args,flush=True);subprocess.run(args,cwd=root,check=True)
def git(root,*args):return subprocess.check_output(['git',*args],cwd=root,text=True,encoding='utf-8').rstrip('\r\n')
def check_root(root,repo):
    if Path(git(root,'rev-parse','--show-toplevel')).resolve()!=root.resolve():raise ValueError('Wrong Git root')
    remote=git(root,'remote','get-url','origin').rstrip('/').removesuffix('.git')
    if not re.fullmatch(r'(?:https://github\.com/|git@github\.com:)JFeimster/'+repo,remote,re.I):raise ValueError('Unexpected origin '+remote)
    if git(root,'branch','--show-current')!='main':raise ValueError('Use main branch')
def mapping(cap,dft):
    kits=read(cap/'site/data/playbooks.registry.json')['playbooks']; out={}
    for p in sorted((dft/'resources').glob('*/resource.json')):
        r=read(p);slug=r.get('slug','')
        if 'capital stack operator series' not in [str(t).lower() for t in r.get('tags',[])]:continue
        if not SLUG.fullmatch(slug) or p.parent.name!=slug:raise ValueError('Invalid resource slug')
        if r.get('publishing',{}).get('visibility')!='Public':continue
        urls={x.get('url') for x in r.get('delivery',{}).get('options',[])}
        matches=[]
        for k in kits:
            kit=k.get('implementationKit',{});number=re.search(r'(\d{2})$',kit.get('series',''))
            for a in kit.get('assets',[]):
                if a.get('file') in ROLES and BASE+a['path'] in urls and number:matches.append((k['id'],number.group(1),ROLES[a['file']]))
        if len(matches)!=1:raise ValueError('Ambiguous or absent kit association: '+slug)
        kit,num,role=matches[0];out[slug]=(p,r,kit,num,role)
    if not out:raise ValueError('No mapped resources')
    return out

def inspect_png(b):
    if not b.startswith(b'\x89PNG\r\n\x1a\n'):raise ValueError('Not genuine PNG')
    with Image.open(io.BytesIO(b)) as im:
        if im.format!='PNG' or getattr(im,'n_frames',1)!=1:raise ValueError('Expected static PNG')
        im.load();w,h=im.size
        if min(w,h)<400 or max(w,h)>6000 or abs(w/h-1.6)>0.035:raise ValueError('Expected near 8:5 image, 400–6000 px')
        return im.convert('RGB')
def encode(im):
    if not features.check('webp'):raise ValueError('Pillow WebP support missing')
    for q in (88,84,80,76,72):
        f=io.BytesIO();im.save(f,'WEBP',quality=q,method=6);b=f.getvalue()
        if len(b)<=250000:break
    return b

def verify_bytes(a,b):
    if b[:4]!=b'RIFF' or b[8:12]!=b'WEBP':raise ValueError('Not WebP: '+a['resourceSlug'])
    with Image.open(io.BytesIO(b)) as im:
        im.load()
        if im.format!='WEBP' or list(im.size)!=[a['width'],a['height']]:raise ValueError('Image dimensions mismatch')
    if len(b)!=a['bytes'] or sha(b)!=a['sha256']:raise ValueError('Image integrity mismatch')
def projection(reg):return {'schemaVersion':'1.0','series':'Capital Stack Operator Series','assets':sorted([x['artwork'] for x in reg['assets'] if 'artwork' in x],key=lambda x:x['resourceSlug'])}
def manifest(cap):
    reg=read(cap/'site/data/source-assets.registry.json'); m=projection(reg)
    if read(cap/'site/data/resource-artwork.json')!=m:raise ValueError('Manifest stale')
    for a in m['assets']:
        if not SLUG.fullmatch(a['resourceSlug']) or a['imageUrl']!=BASE+'/assets/images/capital-stack/'+a['resourceSlug']+'.webp':raise ValueError('Unsafe asset URL')
        verify_bytes(a,(cap/'site/assets/images/capital-stack'/ (a['resourceSlug']+'.webp')).read_bytes())
    return m

def process(cap,dft,plan=False):
    maps=mapping(cap,dft); rp=cap/'site/data/source-assets.registry.json';reg=read(rp); entries={x['artwork']['resourceSlug']:x for x in reg['assets'] if 'artwork' in x}; jobs=[]; seen=set()
    for p in sorted((cap/'artwork/inbox').glob('*.png')):
        if p.is_symlink():raise ValueError('Symlink input')
        slug=re.sub(r'-v\d+$','',p.stem)
        if slug not in maps or slug in seen:raise ValueError('Unknown or ambiguous input '+p.name)
        seen.add(slug); b=p.read_bytes(); im=inspect_png(b); old=entries.get(slug); olda=old['artwork'] if old else {}; out=cap/'site/assets/images/capital-stack'/f'{slug}.webp'
        if olda.get('masterSha256')==sha(b):
            verify_bytes(olda,out.read_bytes());print('Unchanged',slug);continue
        v=olda.get('version',0)+1; explicit=re.search(r'-v(\d+)$',p.stem)
        if explicit and int(explicit.group(1))!=v:raise ValueError('Version mismatch '+p.name)
        _,r,kit,num,role=maps[slug]; web=encode(im); original=f'{slug}-v{v:02}.png'; alt=r['name']+' — Capital Stack Operator Series Kit '+num+' resource artwork.'
        a=dict(assetId=f'csos-{num}-{role}',kitId=kit,kitNumber=num,resourceType=role,resourceSlug=slug,version=v,brand='moonshine-capital',brandVariant='m-orbit',imageUrl=BASE+'/assets/images/capital-stack/'+slug+'.webp',width=im.width,height=im.height,bytes=len(web),sha256=sha(web),masterSha256=sha(b),alt=alt,format='webp',mimeType='image/webp')
        verify_bytes(a,web); entry=dict(file='/assets/images/capital-stack/'+slug+'.webp',source='Capital Stack Operator Series — operator-supplied artwork',original=original,alt=alt,artwork=a)
        archive=cap/'artwork/masters'/original
        if archive.exists() and archive.read_bytes()!=b:raise ValueError('Master collision')
        jobs.append((p,archive,b,out,web,old,entry));print('PLAN',slug,v,im.size,len(web))
    if plan:return
    for p,archive,b,out,web,old,entry in jobs:
        atomic(archive,b);atomic(out,web)
        if old:reg['assets'].remove(old)
        reg['assets'].append(entry)
    write(rp,reg);write(cap/'site/data/resource-artwork.json',projection(reg));manifest(cap)
    # Intake remains until operator removes it; replay is safe, originals are retained.

def live(a):
    req=urllib.request.Request(a['imageUrl']+'?v='+a['sha256'],headers={'Cache-Control':'no-cache','User-Agent':'CapitalStackArtwork/1.0'})
    with urllib.request.urlopen(req,timeout=20) as r:
        if r.geturl().split('?')[0]!=a['imageUrl'] or r.headers.get_content_type()!='image/webp':raise ValueError('Unexpected live response')
        verify_bytes(a,r.read(4000001))
def association_plan(cap,dft):
    m=manifest(cap); maps=mapping(cap,dft); plan=[]
    for a in m['assets']:
        if a['resourceSlug'] not in maps:raise ValueError('Missing resource association: '+a['resourceSlug'])
        p,r,kit,num,role=maps[a['resourceSlug']]
        if (kit,num,role)!=(a['kitId'],a['kitNumber'],a['resourceType']):raise ValueError('Resource association changed: '+a['resourceSlug'])
        if not isinstance(r.get('media'),dict):raise ValueError('Missing media: '+a['resourceSlug'])
        updated=json.loads(json.dumps(r));updated['media']['thumbnailUrl']=a['imageUrl'];updated['media']['imageAlt']=a['alt']
        plan.append((p,r,updated))
    return plan

def sync(cap,dft):
    plan=association_plan(cap,dft) # Validate every association before the first write.
    for p,old,new in plan:
        if old!=new:write(p,new)
    run(dft,'node','scripts/build-resource-registry.mjs');run(dft,'node','scripts/check-resources.mjs')

def clean(root):return not git(root,'status','--porcelain','--untracked-files=all')
def prepare(root,allow_dirty=False):
    run(root,'git','fetch','origin','main')
    ahead=int(git(root,'rev-list','--count','origin/main..HEAD'))
    behind=int(git(root,'rev-list','--count','HEAD..origin/main'))
    if ahead:raise ValueError('Unrecognized local commits or divergent main in '+str(root))
    if not allow_dirty and not clean(root):raise ValueError('Unexpected local changes in '+str(root))
    if behind:
        if not clean(root):raise ValueError('Cannot fast-forward a dirty worktree: '+str(root))
        run(root,'git','merge','--ff-only','origin/main')

def commit(root,allowed,message):
    changed=git(root,'status','--porcelain','--untracked-files=all').splitlines()
    for l in changed:
        name=l[3:]
        if not any(name==x or (x.endswith('/') and name.startswith(x)) for x in allowed):raise ValueError('Unrelated change: '+l)
    if changed:
        for l in changed:run(root,'git','add','--',l[3:])
        run(root,'git','commit','-m',message)
    if git(root,'rev-list','--count','origin/main..HEAD')!='0':run(root,'git','push','origin','main')

def checkpoint_path(cap):
    gitdir=Path(git(cap,'rev-parse','--absolute-git-dir'))
    return gitdir/'artwork-release-checkpoint.json'
def fingerprint(cap):return sha(json.dumps(manifest(cap),sort_keys=True,separators=(',',':')).encode())
def identity(root):return {'root':str(root.resolve()),'origin':git(root,'remote','get-url','origin')}
def save_checkpoint(cap,cp):write(checkpoint_path(cap),cp)
def reconcile(cap,dft,cp):
    if cp.get('version')!=1 or cp.get('cap')!=identity(cap) or cp.get('dft')!=identity(dft):raise ValueError('Stale checkpoint: repository identity changed')
    if cp.get('cap_sha')!=git(cap,'rev-parse','HEAD') or cp.get('dft_sha')!=git(dft,'rev-parse','HEAD') or cp.get('fingerprint')!=fingerprint(cap):raise ValueError('Stale checkpoint: commit or manifest changed; inspect and remove checkpoint before starting a new release')
    if not clean(cap):raise ValueError('Unexpected canonical worktree changes during resume')
    plan=association_plan(cap,dft); expected={str(p.relative_to(dft)).replace('\\','/'):new for p,old,new in plan}
    changes=git(dft,'status','--porcelain','--untracked-files=all').splitlines()
    if any(x[:2].strip() not in ('M','MM') for x in changes):raise ValueError('Unexpected consumer changes during resume')
    for x in changes:
        name=x[3:]
        if name in expected:
            base=json.loads(git(dft,'show','HEAD:'+name)); desired=json.loads(json.dumps(base))
            desired['media']['thumbnailUrl']=expected[name]['media']['thumbnailUrl'];desired['media']['imageAlt']=expected[name]['media']['imageAlt']
            if read(dft/name)!=desired:raise ValueError('Unexpected consumer edit: '+name)
        elif name=='data/distilled-funding-tools.json':
            # A generated file may represent either the original tree or all intended edits.
            baseline=json.loads(git(dft,'show','HEAD:'+name));actual=read(dft/name)
            all_records=[]
            for p in (dft/'resources').glob('*/resource.json'):
                if p.parent.name.startswith(('.', '_')):continue
                name2=str(p.relative_to(dft)).replace('\\','/');r=read(p)
                if name2 in expected:r=expected[name2]
                all_records.append(r)
            all_records.sort(key=lambda r:(r.get('publishing',{}).get('sortPriority',999999),r.get('slug','')))
            if actual!=baseline and actual!=all_records:raise ValueError('Unexpected generated consumer registry change')
        else:raise ValueError('Unexpected consumer edit: '+name)

def deployment_ready(cap,commit_sha):
    # GitHub's commit status identifies the exact Vercel deployment; inspect the production alias.
    statuses=json.loads(subprocess.check_output(['gh','api',f'repos/JFeimster/capability-lab/commits/{commit_sha}/status'],cwd=cap,text=True))
    status=next((x for x in statuses.get('statuses',[]) if x.get('context')=='Vercel'),None)
    if not status or status.get('state') in ('pending','queued'):return False
    if status.get('state')!='success':raise ValueError('Vercel deployment failed: '+str(status.get('description')))
    url=status.get('target_url','');match=re.search(r'/([A-Za-z0-9]+)$',url)
    if not match:raise ValueError('Unrecognized Vercel deployment status URL')
    command=shutil.which('vercel.cmd') or shutil.which('vercel')
    if not command:raise ValueError('Vercel CLI is required to verify production alias')
    raw=subprocess.check_output([command,'inspect','capabilitylab.vercel.app','--format=json'],cwd=cap,text=True)
    data=json.loads(raw)
    return data.get('id')=='dpl_'+match.group(1) and data.get('readyState')=='READY' and data.get('target')=='production' and 'capabilitylab.vercel.app' in data.get('aliases',[])

class DeploymentPending(Exception):pass

def wait_deployment(cap,commit_sha,timeout=120,interval=10):
    deadline=time.monotonic()+timeout
    while True:
        if deployment_ready(cap,commit_sha):return
        if time.monotonic()>=deadline:raise DeploymentPending('Deployment pending; resume with .\\Process-Artwork.ps1 -Release -Resume')
        time.sleep(min(interval,max(0,deadline-time.monotonic())))

def release(cap,dft,resume=False):
    path=checkpoint_path(cap)
    if resume:
        if not path.exists():raise ValueError('No release checkpoint to resume')
        cp=read(path)
        prepare(cap)
        run(dft,'git','fetch','origin','main')
        consumer_head=git(dft,'rev-parse','HEAD')
        if consumer_head!=cp.get('dft_sha'):
            if not cp.get('consumer_tree') or not clean(dft) or git(dft,'rev-parse','HEAD^')!=cp['dft_sha'] or git(dft,'rev-parse','HEAD^{tree}')!=cp['consumer_tree'] or git(dft,'rev-parse','origin/main') not in (cp['dft_sha'],consumer_head):raise ValueError('Stale checkpoint or unrecognized consumer commit')
            # Reconcile the checkpoint against its original consumer parent and canonical state.
            if cp.get('cap')!=identity(cap) or cp.get('dft')!=identity(dft) or cp.get('cap_sha')!=git(cap,'rev-parse','HEAD') or cp.get('fingerprint')!=fingerprint(cap) or not clean(cap):raise ValueError('Stale checkpoint: canonical state changed')
            association_plan(cap,dft)
        else:
            prepare(dft,allow_dirty=True);reconcile(cap,dft,cp)
    else:
        if path.exists():raise ValueError('Release checkpoint exists; use -Release -Resume or inspect it before starting over: '+str(path))
        prepare(cap);prepare(dft)
        process(cap,dft);run(cap,'node','scripts/validate.mjs');run(cap,sys.executable,'-m','unittest','discover','-s','scripts/artwork','-p','test_*.py')
        commit(cap,['scripts/artwork/','Process-Artwork.ps1','.gitignore','site/data/source-assets.registry.json','site/data/resource-artwork.json','site/assets/images/capital-stack/','docs/ARTWORK-AUTOMATION.md'],'Add Capital Stack artwork automation and assets')
        cp={'version':1,'cap':identity(cap),'dft':identity(dft),'cap_sha':git(cap,'rev-parse','HEAD'),'dft_sha':git(dft,'rev-parse','HEAD'),'fingerprint':fingerprint(cap),'stages':['canonical-pushed']}
        save_checkpoint(cap,cp)
    wait_deployment(cap,cp['cap_sha'])
    # A matching READY deployment makes every HTTP failure, including 404, a hard error.
    for a in manifest(cap)['assets']:live(a)
    if 'assets-verified' not in cp['stages']:cp['stages'].append('assets-verified');save_checkpoint(cap,cp)
    if git(dft,'rev-parse','HEAD')==cp['dft_sha']:
        sync(cap,dft)
        # Verify every changed record against its committed parent before staging.
        reconcile(cap,dft,cp)
        changed=git(dft,'status','--porcelain','--untracked-files=all').splitlines()
        if changed:
            for line in changed:run(dft,'git','add','--',line[3:])
            cp['consumer_tree']=git(dft,'write-tree');save_checkpoint(cap,cp)
            run(dft,'git','commit','-m','Synchronize canonical Capital Stack artwork')
    if git(dft,'rev-parse','origin/main')!=git(dft,'rev-parse','HEAD'):run(dft,'git','push','origin','main')
    path.unlink();print('Release complete; canonical and consumer changes are synchronized.')
def main():
    p=argparse.ArgumentParser();p.add_argument('mode',choices=['plan','process','sync','release','verify','watch']);p.add_argument('--cap',type=Path,required=True);p.add_argument('--dft',type=Path,required=True);p.add_argument('--resume',action='store_true');args=p.parse_args();cap=args.cap.resolve();dft=args.dft.resolve();check_root(cap,'capability-lab');check_root(dft,'distilled-funding-tools')
    if args.mode in ('plan','process'):process(cap,dft,args.mode=='plan')
    elif args.mode=='sync':sync(cap,dft)
    elif args.mode=='release':release(cap,dft,args.resume)
    elif args.mode=='verify':
        for a in manifest(cap)['assets']:live(a);print('Verified',a['resourceSlug'])
    else:
        while True:process(cap,dft);time.sleep(10)
if __name__=='__main__':
    try:main()
    except DeploymentPending as e:print('PENDING:',e,file=sys.stderr);sys.exit(2)
    except Exception as e:print('STOP:',e,file=sys.stderr);sys.exit(1)
