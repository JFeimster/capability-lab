import {makePilot} from './architecture-handoff.mjs';
export const LIMIT=1048576;
const text=(v,max=2000)=>{if(typeof v!=='string'||v.length>max)throw Error('Invalid text');return v;};
const date=v=>{if(typeof v!=='string'||!Number.isFinite(Date.parse(v)))throw Error('Invalid date');return v;};
const number=v=>{if(v!==null&&(typeof v!=='number'||!Number.isFinite(v)||v<0))throw Error('Invalid measurement');return v;};
export function normalize(raw,books){
 if(raw?.kind!=='capability-lab-implementation-pilot'||!['1.0.0','2.0.0'].includes(raw.schemaVersion)||raw.authorization!=='none')throw Error('Unsupported pilot');
 const b=books.find(x=>x.id===raw.playbookId);if(!b)throw Error('Unknown playbook');
 const base=makePilot(raw.architecture,b.id,raw.evidence);
 if(new Set(base.evidence.map(r=>r.checkpoint)).size!==base.evidence.length)throw Error('Duplicate checkpoints');
 if(base.evidence.some(r=>r.status!=='pending'&&!r.evidence.trim()))throw Error('Evidence required for pass or fail');
 const old=raw.schemaVersion==='1.0.0';
 const m=old?{baseline:null,observed:null,unit:'',method:'',baselineSample:null,observedSample:null}:raw.measurement;
 if(!m||!Array.isArray(old?[]:raw.history))throw Error('Invalid pilot details');
 const measurement={metricId:b.metricId,baseline:number(m.baseline),observed:number(m.observed),unit:text(m.unit,80),method:text(m.method),baselineSample:number(m.baselineSample),observedSample:number(m.observedSample)};
 if(!old&&m.metricId!==b.metricId)throw Error('Metric mismatch');
 for(const n of [measurement.baselineSample,measurement.observedSample])if(n!==null&&(!Number.isSafeInteger(n)||n<1))throw Error('Invalid sample size');
 const history=old?[]:raw.history;if(history.length>100)throw Error('History limit reached');
 const id=old?globalThis.crypto.randomUUID():text(raw.id,100);if(!/^[a-zA-Z0-9-]{1,100}$/.test(id))throw Error('Invalid pilot ID');
 return {...base,schemaVersion:'2.0.0',id,title:old?b.title:(text(raw.title,150).trim()||b.title),measurement,history:history.map(h=>({at:date(h.at),reviewer:text(h.reviewer,100),note:text(h.note),evidence:makePilot(base.architecture,b.id,h.evidence).evidence})),updatedAt:old?new Date().toISOString():date(raw.updatedAt)};
}
export function compare(m){if(m.baseline===null||m.observed===null||!m.unit.trim()||!m.method.trim()||!m.baselineSample||!m.observedSample)return null;return {delta:m.observed-m.baseline,percent:m.baseline===0?null:(m.observed-m.baseline)/m.baseline*100};}
export function portfolio(raw,books){if(raw?.kind!=='capability-lab-pilot-portfolio'||raw.schemaVersion!=='1.0.0'||!Array.isArray(raw.pilots)||raw.pilots.length>30)throw Error('Invalid portfolio');const pilots=raw.pilots.map(r=>normalize(r,books));if(new Set(pilots.map(p=>p.id)).size!==pilots.length)throw Error('Duplicate pilot IDs');return pilots;}
export function envelope(pilots,books){const raw={kind:'capability-lab-pilot-portfolio',schemaVersion:'1.0.0',pilots};const validated={...raw,pilots:portfolio(raw,books)};if(new TextEncoder().encode(JSON.stringify(validated)).length>LIMIT)throw Error('Portfolio exceeds 1 MiB');return validated;}
