// Node 22+, read-only public discovery; no report upload or execution.
const origin='https://capabilitylab.vercel.app';
const response=await fetch(origin+'/data/developer-discovery.v1.json',{redirect:'error'});
if(!response.ok)throw Error('Discovery unavailable: '+response.status);
const manifest=await response.json();
if(manifest.version!=='1.0.0'||manifest.origin!==origin)throw Error('Unsupported discovery contract');
const resolve=p=>{if(typeof p!=='string'||!p.startsWith('/')||p.startsWith('//'))throw Error('Invalid path');const u=new URL(p,origin);if(u.origin!==origin)throw Error('Unexpected origin');return u.href;};
console.log(JSON.stringify({registries:manifest.registries.map(r=>({...r,url:resolve(r.path)})),assets:manifest.assets.map(a=>({...a,url:resolve(a.path)}))},null,2));
