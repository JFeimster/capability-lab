import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs/promises';
import {defaults,discovery,distribution,valueScore,businessCase,makeReport,importReport,markdown,validate,SECTIONS} from '../site/assets/js/engine.mjs';
import {buildEmbed,allowedParent,cleanAttribution,trackedUrl} from '../site/assets/js/embed.mjs';
const model=JSON.parse(await fs.readFile(new URL('../site/data/assessment-model.json',import.meta.url),'utf8'));const fresh=()=>Object.fromEntries(SECTIONS.map(k=>[k,defaults(model,k)]));const d=()=>fresh().discover,a=()=>fresh().distribution,v=()=>fresh().value;
const ready=()=>({...a(),audience:'public',proprietary:'no',demand:'yes',validated:'yes',access:'yes',separation:'yes',support:'yes',policy:'yes',consequential:'no',oversight:'yes'});
test('article economics exactly reproduce 625 hours and $19,475 annual net',()=>{const r=valueScore(model,v());assert.equal(r.annualHours,625);assert.equal(r.annualGross,21875);assert.equal(r.annualOperating,2400);assert.equal(r.annualNet,19475);assert.equal(r.firstYearNet,16475);assert.equal(r.firstYearCost,5400);assert(Math.abs(r.paybackMonths-3000/(19475/12))<1e-10);});
test('realization reduces modeled capacity, not cost',()=>{const r=valueScore(model,{...v(),realization:50});assert.equal(r.annualHours,312.5);assert.equal(r.annualGross,10937.5);assert.equal(r.annualOperating,2400);});
test('zero realization means no benefit and no payback',()=>{const r=valueScore(model,{...v(),realization:0});assert.equal(r.annualGross,0);assert.equal(r.paybackMonths,null);assert.equal(r.breakEvenMinutes,null);assert.equal(r.firstYearNet,-5400);});
test('zero cost ROI is null, not infinity',()=>{const r=valueScore(model,{...v(),monthly:0,setup:0});assert.equal(r.roi,null);assert.equal(r.paybackMonths,0);assert.equal(r.breakEvenMinutes,0);});
test('negative net has no payback',()=>{const r=valueScore(model,{...v(),monthly:3000});assert(r.annualNet<0);assert.equal(r.paybackMonths,null);assert(r.blockers.length);});
test('invalid empty, negative, infinity, fraction, boolean and bad options rejected',()=>{for(const raw of ['',-1,Infinity,1.5,true,null])assert.throws(()=>valueScore(model,{...v(),people:raw}));assert.throws(()=>distribution(model,{...a(),audience:'<script>'}));assert.throws(()=>discovery(model,{...d(),name:' '}));assert.throws(()=>discovery(model,{...d(),problem:'x'.repeat(501)}));});
test('numeric form strings accepted, enums strictly validated',()=>{assert.equal(validate(model,'value',{...v(),people:'5'}).people,5);assert.throws(()=>validate(model,'discover',{...d(),frequency:'5'}));});
test('all high discovery weights total 100, all zero total zero',()=>{let raw={...d(),risk:'low',review:'yes'};for(const k of Object.keys(model.discoveryWeights))raw[k]='4';assert.equal(discovery(model,raw).score,100);for(const k of Object.keys(model.discoveryWeights))raw[k]='0';assert.equal(discovery(model,raw).score,0);});
test('high score cannot override missing process or human review',()=>{const r=discovery(model,{...d(),clarity:'0',review:'no'});assert.equal(r.recommendation,'Resolve prerequisites first');assert(r.blockers.some(x=>x.includes('approval')));});
test('high risk with review remains human-led draft-only',()=>{assert.equal(discovery(model,d()).recommendation,'Human-led, draft-only pilot');});
test('default distribution is private prototype',()=>{assert.equal(distribution(model,a()).recommendation,'Private prototype only');});
test('validated internal capability stays private even with external demand',()=>{assert.equal(distribution(model,{...ready(),audience:'internal'}).recommendation,'Private / restricted operations');});
test('each external gate prevents public candidacy',()=>{for(const k of ['validated','access','demand','separation','support','policy']){const r=distribution(model,{...ready(),[k]:'unknown'});assert.notEqual(r.recommendation,'Public distribution candidate',k);}assert.notEqual(distribution(model,{...ready(),proprietary:'unknown'}).recommendation,'Public distribution candidate');});
test('consequential actions without review block broader rollout',()=>{const r=distribution(model,{...ready(),consequential:'yes',oversight:'no'});assert.equal(r.recommendation,'Private prototype only');assert(r.blockers.some(x=>x.includes('approval')));});
test('validated external demand and controls permit public candidate, never guaranteed approval',()=>{const r=distribution(model,ready());assert.equal(r.recommendation,'Public distribution candidate');assert.equal(r.stage,4);assert.match(r.reason,/not platform approval/);});
test('named customers get controlled candidate not public',()=>{const r=distribution(model,{...ready(),audience:'partners'});assert.match(r.recommendation,/Controlled customer/);assert.equal(r.stage,3);});
test('consolidated case flags incompatible risk/demand assumptions',()=>{const input=fresh();input.distribution=ready();input.value.demandValue='0';const r=businessCase(model,input);assert(r.cross.length>=2);assert.match(r.next,/Reconcile/);});
test('reports round-trip validated inputs and never trust cached result',()=>{const input=fresh(),report=makeReport(model,'business-case',input);report.result.value.annualNet=99999999;assert.deepEqual(importReport(model,report),input);assert.equal(makeReport(model,'business-case',importReport(model,report)).result.value.annualNet,19475);});
test('partial report and incompatible imports handled',()=>{const input=fresh(),r=makeReport(model,'discover',input);assert.deepEqual(Object.keys(importReport(model,r)),['discover']);assert.throws(()=>importReport(model,{...r,schemaVersion:'2.0.0'}));assert.throws(()=>importReport(model,{...r,section:'value'}));assert.throws(()=>importReport(model,{...r,inputs:{...r.inputs,value:v()}}));});
test('markdown escapes markup and includes sources, evidence and handoffs',()=>{const input=fresh();input.discover.name='<img onerror=x>';const r=makeReport(model,'business-case',input),md=markdown(r,model);assert(md.includes('\\<img'));assert(md.includes('https://youtu.be/LrYxrR_79oQ'));assert(md.includes('Manual')||md.includes('manual transfer'));assert(md.includes('625'));});
test('embed only accepts fixed routes and safe height',()=>{const tool={path:'/value/',name:'Value <score>'};const r=buildEmbed(tool,'article',1500);assert(r.markup.includes('embed=1'));assert(r.markup.includes('&amp;'));assert(r.markup.includes('&lt;score&gt;'));assert(r.link.includes('utm_source=wix'));assert(!r.link.includes('embed=1'));assert(buildEmbed(tool,'community',1500).linkOnly);assert.throws(()=>buildEmbed({...tool,path:'https://evil.example'},'article',1500));assert.throws(()=>buildEmbed(tool,'article',0));});
test('embed origin and attribution checks block deceptive hosts and unbounded input',()=>{assert(allowedParent('https://www.distilledfunding.com'));assert(allowedParent('https://site.wixsite.com'));assert(!allowedParent('https://distilledfunding.com.evil.example'));assert(!allowedParent('http://site.wix.com'));assert(!allowedParent('https://evil.example'));assert(allowedParent('http://127.0.0.1:8080','http://127.0.0.1:8081',true));assert.deepEqual(cleanAttribution({utm_source:'WIX',partner_id:'bad<script>',foo:'ignored'}),{utm_source:'wix'});});
test('field validation exposes the rejected input to the form',()=>{
 assert.throws(()=>validate(model,'value',{...v(),people:''}),{fieldId:'value-people'});
 assert.throws(()=>validate(model,'discover',{...d(),name:' '}),{fieldId:'discover-name'});
 assert.throws(()=>validate(model,'distribution',{...a(),audience:'invalid'}),{fieldId:'distribution-audience'});
});
test('fractional rates from existing reports keep their original precision',()=>{
 const report=makeReport(model,'value',{value:{...v(),rate:35.001}});
 assert.equal(importReport(model,report).value.rate,35.001);
});
test('generated frames delegate clipboard writes to the embedded tool',()=>{
 const result=buildEmbed({path:'/value/',name:'Scorecard'},'article',1500);
 assert.match(result.markup,/<iframe [^>]* allow="clipboard-write"/);
 assert.equal(result.height,1200);assert.equal(result.maxWidth,940);assert.match(result.markup,/max-width:940px/);assert.match(result.markup,/max-height:1200px/);
 const flexible=buildEmbed({id:'value',path:'/value/',name:'Scorecard'},'newsletter',2100,{utm_campaign:'Winter-26',utm_content:'scorecard'});assert.equal(flexible.height,2100);assert.equal(flexible.maxWidth,null);assert.equal(new URL(flexible.link).searchParams.get('utm_campaign'),'winter-26');assert.equal(new URL(flexible.link).searchParams.get('utm_content'),'scorecard');
 assert(buildEmbed({path:'/business-case/',name:'Business Case'},'community',1800).linkOnly);
});
test('tool navigation preserves cleaned attribution on same-origin destinations',()=>{
 const launched='https://capabilitylab.vercel.app/discover/?embed=1&utm_source=WIX&utm_medium=article&partner_id=bad%20id';
 const combined='https://capabilitylab.vercel.app/business-case/';
 assert.equal(trackedUrl('/business-case/',launched),combined+'?utm_source=wix&utm_medium=article');
 assert.equal(trackedUrl('/business-case/?utm_source=direct#main',launched),combined+'?utm_source=direct&utm_medium=article#main');
 assert.equal(trackedUrl('https://stacklab-beta.vercel.app/',launched),'https://stacklab-beta.vercel.app/');
});

test('executive Markdown retains modeled economics, evidence gaps and ordered actions',()=>{
 const report=makeReport(model,'business-case',fresh());
 const text=markdown(report,model);
 for(const heading of ['## Executive recommendation','### Modeled economics','### Evidence gaps','### Prioritized actions','### Inputs','## Technical handoffs'])assert.ok(text.includes(heading));
 assert.match(text,/1\. Resolve:/);
 assert.match(text,/not guaranteed cash savings or revenue/);
});
