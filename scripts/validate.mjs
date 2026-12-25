import fs from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {SECTIONS,defaults,makeReport,markdown,importReport,validate} from '../site/assets/js/engine.mjs';
const root=fileURLToPath(new URL('../',import.meta.url)),site=path.join(root,'site');
const json=async p=>JSON.parse(await fs.readFile(path.join(site,p),'utf8'));
const model=await json('data/assessment-model.json'),reg=await json('data/tools.registry.json'),brand=await json('data/brand.json'),assets=await json('data/source-assets.registry.json'),examples=await json('data/use-cases.json');
assert.equal(brand.origin,'https://capabilitylab.vercel.app');assert.equal(brand.theme.accent,'#00F23D');assert.equal(reg.tools.length,4);assert.equal(new Set(reg.tools.map(t=>t.id)).size,4);assert.equal(new Set(reg.tools.map(t=>t.path)).size,4);assert.equal(examples.examples.length,5);
for(const section of SECTIONS){const f=model.fields[section];assert(f.length>0);assert.equal(new Set(f.map(x=>x.id)).size,f.length);}
for(const weights of [model.discoveryWeights,model.valueWeights])assert.equal(Object.values(weights).reduce((a,b)=>a+b,0),100);
const workedExamples = await json('data/example-cases.json');
const valueFields = model.fields.value.filter(field => field.type === 'number').map(field => field.id).sort();
assert.equal(workedExamples.currency, 'USD');
assert(Array.isArray(workedExamples.cases) && workedExamples.cases.length > 0);
const caseIds = new Set(['main', 'example-cases', 'examples-status', 'your-case']);
for (const exampleCase of workedExamples.cases) {
  assert.match(exampleCase.id, /^[a-z][a-z0-9-]*$/);
  assert(!caseIds.has(exampleCase.id), `Duplicate or reserved example ID: ${exampleCase.id}`);
  caseIds.add(exampleCase.id);
  for (const field of ['title', 'problem', 'discovery', 'distribution', 'limitation', 'nextStep']) {
    assert(typeof exampleCase[field] === 'string' && exampleCase[field].trim(), `${exampleCase.id}: ${field}`);
  }
  assert.deepEqual(Object.keys(exampleCase.value).sort(), valueFields, exampleCase.id);
  assert(Object.values(exampleCase.value).every(Number.isFinite), exampleCase.id);
  validate(model, 'value', {...defaults(model, 'value'), ...exampleCase.value});
}
const example=Object.fromEntries(SECTIONS.map(k=>[k,defaults(model,k)]));const report=makeReport(model,'business-case',example);assert(markdown(report,model).includes('$21,875.00'));assert.deepEqual(importReport(model,report),example);
const files=[];async function walk(dir){for(const e of await fs.readdir(dir,{withFileTypes:true})){const f=path.join(dir,e.name);if(e.isDirectory())await walk(f);else if(e.isFile())files.push(f);else throw Error('Unexpected symlink: '+f);}}await walk(site);
const routes=['/','/discover/','/distribution/','/value/','/business-case/','/how-it-works/','/examples/','/resources/','/embed/','/publisher/','/templates/','/industries/','/industries/small-business/','/industries/agencies/','/industries/professional-services/','/industries/ecommerce/','/industries/funding-operations/','/industries/software/','/methodology/','/playbooks/','/glossary/','/developers/','/changelog/','/brand/','/compare/','/productization/','/reports/','/privacy/'];
for(const route of routes){const f=path.join(site,route,'index.html');const txt=await fs.readFile(f,'utf8');assert(txt.includes(`<link rel="canonical" href="${brand.origin}${route}">`));assert.equal((txt.match(/<h1(?:\s|>)/g)||[]).length,1,route);assert(txt.includes('id="main"'));assert(!/\son\w+=|<style\b|style="/i.test(txt),'Inline HTML handler/style '+route);}
for(const t of reg.tools){assert(routes.includes(t.path));assert(t.status==='live'&&t.embed);assert(t.handoff.startsWith('https://stacklab-beta.vercel.app/'));}
const publisher=await json('data/publisher.registry.json');assert.equal(publisher.version,'1.0.0');assert(publisher.channels.article.wix&&publisher.channels.community.linkOnly);for(const r of publisher.resources)assert(URL.canParse(r.url));
for(const a of assets.assets)await fs.access(path.join(site,a.file));
for(const f of files.filter(x=>x.endsWith('.html'))){const text=await fs.readFile(f,'utf8');for(const [,url] of text.matchAll(/(?:href|src)="(\/[^"#?]*)(?:[?#][^"]*)?"/g)){let loc=path.join(site,url);if(url.endsWith('/'))loc=path.join(loc,'index.html');await fs.access(loc).catch(()=>{throw Error('Missing reference '+url+' in '+f)});}}
const sitemap=await fs.readFile(path.join(site,'sitemap.xml'),'utf8');for(const r of routes.filter(x=>x!='/privacy/'))assert(sitemap.includes(`<loc>${brand.origin}${r}</loc>`));assert(!sitemap.includes('/privacy/'));
for(const f of files.filter(x=>x.endsWith('.json')))JSON.parse(await fs.readFile(f,'utf8'));
const config=JSON.parse(await fs.readFile(path.join(root,'vercel.json'),'utf8'));assert.deepEqual(config.git.deploymentEnabled,{main:true,'*':false,'**':false});assert.equal(config.outputDirectory,'dist');assert(config.headers[0].headers.find(x=>x.key==='Content-Security-Policy').value.includes("frame-ancestors 'self'"));
// Public implementation kits: metadata, ownership, links and exact asset bytes.
const playbookKits=await json('data/playbooks.registry.json');
const {createHash:kitHash}=await import('node:crypto');
const kitPage=await fs.readFile(path.join(site,'playbooks/index.html'),'utf8');
const kitPaths=new Set();
for(const p of playbookKits.playbooks){
 if(!p.implementationKit)continue;
 const k=p.implementationKit;
 assert(typeof k.title==='string'&&k.title.trim()&&typeof k.version==='string'&&k.version.trim(),p.id);
 assert(Array.isArray(k.assets)&&k.assets.length>0,p.id);
 assert.match(p.id,/^[a-z][a-z0-9-]*$/);
 const section=kitPage.split('<section class="section" id="'+p.id+'">')[1]?.split('</section>')[0];
 assert(section,'Missing playbook section: '+p.id);
 for(const a of k.assets){
  assert.match(a.file,/^[a-z0-9][a-z0-9.-]+$/);
  assert(!a.file.includes('..')&&a.path==='/downloads/playbooks/'+p.id+'/'+a.file,a.file);
  assert(!kitPaths.has(a.path),'Duplicate kit asset '+a.path);kitPaths.add(a.path);
  assert(typeof a.title==='string'&&a.title.trim()&&typeof a.mediaType==='string'&&a.mediaType.trim(),a.path);
  assert(Number.isSafeInteger(a.bytes)&&a.bytes>0,a.path);assert.match(a.sha256,/^[0-9a-f]{64}$/);
  const bytes=await fs.readFile(path.join(site,a.path));
  assert.equal(bytes.length,a.bytes,a.path);assert.equal(kitHash('sha256').update(bytes).digest('hex'),a.sha256,a.path);
  assert(section.includes('href="'+a.path+'" download'),a.path);
 }
}
console.log(`Validation passed: ${routes.length} HTML routes, ${files.length} public files, registries, links, defaults, export round-trip and Vercel configuration.`);
