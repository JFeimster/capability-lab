import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
const read=relative=>fs.readFile(new URL('../'+relative,import.meta.url),'utf8');
test('eight kits expose forty unique resource cards and preserve forty-eight original downloads',async()=>{
 const reg=JSON.parse(await read('site/data/playbooks.registry.json'));
 const html=await read('site/playbooks/index.html');
 const urls=new Set();let count=0;
 assert.equal(reg.playbooks.length,8);
 for(const p of reg.playbooks){
  const section=html.split('<section class="section" id="'+p.id+'">')[1]?.split('</section>')[0];
  assert(section,p.id);
  const kit=p.implementationKit;
  assert.equal((section.match(/data-resource-slug=/g)||[]).length,5);
  assert.equal(kit.assets[0].detailUrl,kit.assets[1].detailUrl);
  for(const a of kit.assets){assert(a.detailUrl.startsWith('https://tools.distilledfunding.com/'));assert(section.includes('href="'+a.detailUrl+'"'));assert(section.includes('href="'+a.path+'" download'));urls.add(a.detailUrl);count++;}
 }
 assert.equal(urls.size,40);assert.equal(count,48);
 assert.equal((html.match(/data-resource-slug=/g)||[]).length,40);
 assert.equal((html.match(/href="\/downloads\/playbooks\/[^"]+" download/g)||[]).length,48);
});

import {renderPlaybookArtwork} from '../scripts/playbook-artwork.mjs';
test('canonical artwork follows registry changes without changing resource destinations',async()=>{
 const registry=JSON.parse(await read('site/data/resource-artwork.json'));
 const source=await read('site/playbooks/index.html');
 const output=renderPlaybookArtwork(source,registry);
 const slugs=new Set([...source.matchAll(/data-resource-slug="([^"]+)"/g)].map(m=>m[1]));
 const expected=registry.assets.filter(a=>slugs.has(a.resourceSlug));
 assert.equal((output.match(/<img class="kit-artwork"/g)||[]).length,expected.length);
 for(const a of expected){const url=new URL(a.imageUrl);await fs.access(new URL('../site'+url.pathname,import.meta.url));assert(output.includes('src="'+url.pathname+'"'));}
 assert.equal((output.match(/href="\/downloads\/playbooks\/[^"]+" download/g)||[]).length,48);
 assert.equal(renderPlaybookArtwork(output,registry),output);
 assert.equal((renderPlaybookArtwork(source,{assets:[]}).match(/<img class="kit-artwork"/g)||[]).length,0);
});
