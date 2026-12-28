import fs from 'node:fs/promises';
import path from 'node:path';
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function renderPlaybookArtwork(html,registry){
 const assets=new Map(registry.assets.map(a=>[a.resourceSlug,a]));
 return html.replace(/(<article class="kit-resource(?: kit-resource-feature)?" data-resource-slug="([^"]+)">)([\s\S]*?)(<\/article>)/g,(_match,opening,slug,body,closing)=>{
  const a=assets.get(slug);
  body=body.replace(/<img class="kit-artwork"[^>]*>/g,'');
  const url=a?new URL(a.imageUrl):null;
  const valid=url?.origin==='https://capabilitylab.vercel.app'&&url.pathname.startsWith('/assets/images/capital-stack/')&&a.alt&&Number.isInteger(a.width)&&a.width>0&&Number.isInteger(a.height)&&a.height>0;
  const img=valid?'<img class="kit-artwork" src="'+esc(url.pathname)+'" alt="'+esc(a.alt)+'" width="'+a.width+'" height="'+a.height+'" loading="lazy" decoding="async">':'';
  if(body.startsWith('<div class="kit-resource-body">'))body=body.slice('<div class="kit-resource-body">'.length,-6);
  return opening+img+'<div class="kit-resource-body">'+body+'</div>'+closing;
 });
}
export async function applyPlaybookArtwork(root){
 const registry=JSON.parse(await fs.readFile(path.join(root,'data/resource-artwork.json'),'utf8'));
 const file=path.join(root,'playbooks/index.html');
 const html=await fs.readFile(file,'utf8');
 await fs.writeFile(file,renderPlaybookArtwork(html,registry),'utf8');
}
