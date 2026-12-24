import {validate,discovery,distribution,importReport,makeReport} from './engine.mjs';
const exact=(o,keys)=>o&&typeof o==='object'&&!Array.isArray(o)&&Object.keys(o).sort().join('|')===[...keys].sort().join('|');
export function scoreRatings(model,ratings){
 const keys=Object.keys(model.weights);if(!exact(ratings,keys)||keys.some(k=>!Number.isInteger(ratings[k])||ratings[k]<0||ratings[k]>4))throw Error('Ratings must contain all six whole-number factors from 0 to 4.');
 const breakdown=keys.map(key=>({key,weight:model.weights[key],rating:ratings[key],points:model.weights[key]*ratings[key]/4}));
 return {score:Math.round(breakdown.reduce((s,x)=>s+x.points,0)*10)/10,breakdown};
}
export function prerequisites(input){return Number(input.clarity)>=2&&Number(input.data)>=2&&Number(input.owner)>=2&&(input.risk==='low'||input.review==='yes');}
export function opportunity(model,assessment,candidate){
 const d=discovery(model,candidate.discover),s=scoreRatings(assessment,candidate.ratings),r=candidate.ratings;
 const blocked=!prerequisites(d.input)||Object.entries(assessment.minimums).some(([k,v])=>r[k]<v);
 const decision=blocked?'resolve-prerequisites':d.input.risk==='high'?'human-led-draft-only':s.score>=75?'prioritize-pilot':s.score>=50?'collect-evidence':'defer';
 return {...s,decision,blocked,discovery:d};
}
export function rankOpportunities(model,assessment,items){const order=['prioritize-pilot','collect-evidence','defer','human-led-draft-only','resolve-prerequisites'];return items.map(candidate=>({candidate,...opportunity(model,assessment,candidate)})).sort((a,b)=>order.indexOf(a.decision)-order.indexOf(b.decision)||b.score-a.score||a.candidate.id.localeCompare(b.candidate.id));}
export function productization(model,assessment,inputs,ratings){
 const d=discovery(model,inputs.discover),a=distribution(model,inputs.distribution),s=scoreRatings(assessment,ratings),i=a.input;
 const gates=i.demand==='yes'&&i.validated==='yes'&&i.access==='yes'&&i.proprietary!=='unknown'&&i.separation==='yes'&&i.support==='yes'&&i.policy==='yes'&&(i.consequential==='no'||i.oversight==='yes');
 let decision;if(!prerequisites(d.input))decision='remain-restricted';else if(d.input.risk==='high')decision='human-led-draft-only';else if(i.audience==='internal')decision='internal-capability';else if(!gates||ratings.externalDemand<2||a.stage<(i.audience==='partners'?3:4))decision='remain-restricted';else if(i.audience==='partners')decision='controlled-candidate';else if(s.score>=75&&ratings.supportReadiness>=3&&ratings.maintenanceEconomics>=3)decision='external-candidate';else decision='continue-validation';
 return {...s,decision,distributionGatesMet:gates,distribution:a};
}
export const emptyPhase=()=>({opportunities:[],selectedOpportunityId:null,productization:null});
export function validatePhase(model,opp,prod,templates,phase,inputs){
 if(!exact(phase,['opportunities','selectedOpportunityId','productization'])||!Array.isArray(phase.opportunities)||phase.opportunities.length>50)throw Error('Invalid Phase 02 data.');
 const ids=new Set(),known=new Set(templates.templates.map(t=>t.id));
 const opportunities=phase.opportunities.map(c=>{if(!exact(c,['id','templateId','discover','ratings'])||typeof c.id!=='string'||!/^[a-z0-9][a-z0-9-]{0,79}$/.test(c.id)||ids.has(c.id)||!(c.templateId===null||known.has(c.templateId)))throw Error('Invalid or duplicate opportunity ID or template.');ids.add(c.id);if(!exact(c.discover,model.fields.discover.map(f=>f.id)))throw Error('Invalid discovery fields.');const discover=validate(model,'discover',c.discover);scoreRatings(opp,c.ratings);return {id:c.id,templateId:c.templateId,discover,ratings:{...c.ratings}};});
 if(phase.selectedOpportunityId!==null&&!ids.has(phase.selectedOpportunityId))throw Error('Selected opportunity does not exist.');
 const selected=opportunities.find(x=>x.id===phase.selectedOpportunityId);if(selected&&JSON.stringify(selected.discover)!==JSON.stringify(validate(model,'discover',inputs.discover)))throw Error('Selected opportunity differs from the business case discovery.');
 let product=null;if(phase.productization!==null){if(!exact(phase.productization,['ratings']))throw Error('Invalid productization data.');scoreRatings(prod,phase.productization.ratings);product={ratings:{...phase.productization.ratings}};}
 return {opportunities,selectedOpportunityId:phase.selectedOpportunityId,productization:product};
}
export function phaseReport(model,opp,prod,templates,inputs,phase){const base=makeReport(model,'business-case',inputs),valid=validatePhase(model,opp,prod,templates,phase,base.inputs);return {...base,schemaVersion:'2.0.0',phase02:valid,result:{...base.result,phase02:{opportunities:rankOpportunities(model,opp,valid.opportunities),productization:valid.productization?productization(model,prod,base.inputs,valid.productization.ratings):null}}};}
export function importPortable(model,opp,prod,templates,data){if(data?.schemaVersion==='1.0.0')return {inputs:importReport(model,data),phase:null};if(data?.schemaVersion!=='2.0.0'||data.kind!=='capability-lab-report'||data.section!=='business-case')throw Error('Unsupported report version or section.');
 if(!exact(data,['schemaVersion','modelVersion','kind','section','generatedAt','sourceUrls','inputs','result','limitations','phase02'])||typeof data.modelVersion!=='string'||!data.modelVersion.trim()||data.modelVersion.length>32||typeof data.generatedAt!=='string'||!/^\d{4}-\d\d-\d\dT/.test(data.generatedAt)||!Number.isFinite(Date.parse(data.generatedAt))||!Array.isArray(data.sourceUrls)||data.sourceUrls.length>20||data.sourceUrls.some(x=>typeof x!=='string'||x.length>2048||!URL.canParse(x))||!Array.isArray(data.limitations)||data.limitations.length>50||data.limitations.some(x=>typeof x!=='string'||!x.trim()||x.length>1000)||!data.result||typeof data.result!=='object'||Array.isArray(data.result))throw Error('Invalid report envelope.');
 if(!exact(data.inputs,['discover','distribution','value'])||['discover','distribution','value'].some(k=>!exact(data.inputs[k],model.fields[k].map(f=>f.id))))throw Error('Invalid report input fields.');
 const inputs=importReport(model,{...data,schemaVersion:'1.0.0'});const phase=validatePhase(model,opp,prod,templates,data.phase02,inputs);return {inputs,phase};}
