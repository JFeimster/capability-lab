import fs from 'node:fs/promises';
import path from 'node:path';
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function renderNavigation(html,registry,route){
 const groups=registry.groups;
 const active=item=>item.path.startsWith('/')&&item.path.split('#')[0]===route&&!item.path.includes('#');
 const link=(item,description=false)=>'<a href="'+esc(item.path)+'"'+(active(item)?' aria-current="page"':'')+'><strong>'+esc(item.label)+(item.path.startsWith('https:')?' ↗':'')+'</strong>'+(description?'<small>'+esc(item.description)+'</small>':'')+'</a>';
 const menus=groups.map((g,i)=>'<details class="cl-menu"'+(g.links.some(active)?' data-current="true"':'')+'><summary>'+esc(g.label)+' <span aria-hidden="true">⌄</span></summary><div class="cl-mega"><div class="cl-menu-links"><p class="cl-label">'+esc(g.heading)+'</p>'+g.links.map(x=>link(x,true)).join('')+'</div><aside class="cl-feature"><p class="cl-label">FIELD LAB / '+String(i+1).padStart(2,'0')+'</p><div class="cl-feature-mark" aria-hidden="true">// '+String(i+1).padStart(2,'0')+'</div><h2>'+esc(g.feature.label)+'</h2><p>'+esc(g.feature.description)+'</p><a class="btn primary" href="'+esc(g.feature.path)+'">Open workspace →</a></aside></div></details>').join('');
 const header='<header class="topbar cl-header" data-embed-hide><div class="wrap nav cl-nav"><a class="brand" href="/" aria-label="Capability Lab home"><img src="/assets/images/mark.svg" width="38" height="38" alt=""><span>CAPABILITY<span>//LAB</span></span></a><button class="cl-mobile" type="button" aria-controls="cl-primary" aria-expanded="false" hidden>Menu</button><nav id="cl-primary" aria-label="Main navigation">'+menus+'<a class="cl-search" href="/resources/#resource-discovery">Search resources <span aria-hidden="true">↗</span></a></nav></div></header>';
 const footer='<div class="wrap cl-footer-links" data-embed-hide>'+groups.map(g=>'<section><h3>'+esc(g.label)+'</h3>'+g.links.map(x=>link(x)).join('')+'</section>').join('')+'</div>';
 let out=html.replace(/<header class="topbar(?: cl-header)?"[^>]*>[\s\S]*?<\/header>/,header);
 if(out===html&&!html.includes('class="topbar cl-header"'))throw Error('Missing header '+route);
 out=out.replace(/<div class="wrap cl-footer-links" data-embed-hide>[\s\S]*?<\/div>/,'');
 out=out.replace(/<footer(?:\s[^>]*)?>/,m=>m+footer);
 if(!out.includes('/assets/css/navigation.css'))out=out.replace('</head>','<link rel="stylesheet" href="/assets/css/navigation.css"><script type="module" src="/assets/js/navigation.mjs"></script></head>');
 if(route!=='/'&&!out.includes('aria-label="Breadcrumb"')&&!out.includes('class="cl-breadcrumb"')){
 const group=groups.find(g=>g.links.some(active));const item=group?.links.find(active);
 if(item)out=out.replace(/(<main\b[^>]*>)/,'$1<nav class="cl-breadcrumb" aria-label="Breadcrumb" data-embed-hide><a href="/">Home</a><span aria-hidden="true">/</span><span>'+esc(group.label)+'</span><span aria-hidden="true">/</span><span aria-current="page">'+esc(item.label)+'</span></nav>');
 }
 return out;
}
export async function applyNavigation(root){
 const registry=JSON.parse(await fs.readFile(path.join(root,'data/navigation.registry.v1.json'),'utf8'));
 const walk=async dir=>{for(const entry of await fs.readdir(dir,{withFileTypes:true})){const file=path.join(dir,entry.name);if(entry.isDirectory())await walk(file);else if(entry.name==='index.html'){const html=await fs.readFile(file,'utf8');if(!html.includes('class="topbar'))continue;const relative=path.relative(root,dir).split(path.sep).join('/');const route=relative?'/'+relative+'/':'/';const output=renderNavigation(html,registry,route);if(output!==html)await fs.writeFile(file,output,'utf8');}}};
 await walk(root);
}
