// Deterministic, validated business planning rules. No DOM, network or storage.
export const SOURCES={article:'https://www.distilledfunding.com/post/private-vs-public-chatgpt-plugins',video:'https://youtu.be/LrYxrR_79oQ',stack:'https://stacklab-beta.vercel.app'};
export const VERSION='1.0.0';
export const SECTIONS=['discover','distribution','value'];
export const money=n=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:2}).format(n);
export const decimal=n=>new Intl.NumberFormat('en-US',{maximumFractionDigits:2}).format(n);
export function defaults(model,section){return Object.fromEntries(model.fields[section].map(f=>[f.id,f.default]));}
export function validate(model,section,raw){
  if(!SECTIONS.includes(section)||!raw||typeof raw!=='object'||Array.isArray(raw))throw Error('Invalid assessment section.');
  return Object.fromEntries(model.fields[section].map(f=>{
    const invalid=message=>Object.assign(new Error(f.label+': '+message),{fieldId:section+'-'+f.id});
    let v=raw[f.id];
    if(f.type==='number'){
      if(typeof v!=='number'&&typeof v!=='string'||typeof v==='string'&&!v.trim())throw invalid('enter a valid number.');
      v=Number(v);if(!Number.isFinite(v)||v<f.min||v>f.max||(f.step===1&&!Number.isInteger(v)))throw invalid(`enter ${f.step===1?'a whole number':'a number'} from ${f.min} to ${f.max}.`);
    } else if(f.type==='select'){
      if(typeof v!=='string'||!f.options.some(o=>o.value===v))throw invalid('select a listed option.');
    } else {
      if(typeof v!=='string'||!v.trim()||v.trim().length>f.maxLength)throw invalid(`enter 1–${f.maxLength} characters.`);
      v=v.trim();
    }
    return [f.id,v];
  }));
}
function weighted(values,weights){
 const breakdown=Object.entries(weights).map(([key,weight])=>({key,weight,rating:Number(values[key]),points:Number(values[key])*weight/4}));
 if(breakdown.some(x=>!Number.isFinite(x.points)||x.rating<0||x.rating>4||x.weight<0))throw Error('Invalid score model.');
 const sum=breakdown.reduce((a,b)=>a+b.weight,0);if(sum!==100)throw Error('Weights must sum to 100.');
 return {score:Math.round(breakdown.reduce((a,b)=>a+b.points,0)*10)/10,breakdown};
}
export function discovery(model,raw){
 const input=validate(model,'discover',raw);const {score,breakdown}=weighted(input,model.discoveryWeights);const blockers=[];const actions=[];
 if(Number(input.clarity)<2)blockers.push('Document a repeatable process before automating it.');
 if(Number(input.data)<2)blockers.push('Verify required inputs and authorized access before a pilot.');
 if(Number(input.owner)<2)blockers.push('Assign a business owner and measurable acceptance criteria.');
 if(input.risk==='high')blockers.push('Keep consequential decisions human-led; limit the AI to permitted preparation or drafts.');
 if(input.risk!=='low'&&input.review!=='yes')blockers.push('Define approval, escalation and exception handling before testing operational actions.');
 const critical=Number(input.clarity)<2||Number(input.data)<2||Number(input.owner)<2||(input.risk!=='low'&&input.review!=='yes');
 const recommendation=critical?'Resolve prerequisites first':input.risk==='high'?'Human-led, draft-only pilot':score>=model.thresholds.high?'Prioritize a focused pilot':score>=model.thresholds.medium?'Validate with a small experiment':'Revisit after stronger evidence';
 actions.push('Establish a measured baseline for '+input.success+'.','Test a narrow workflow with synthetic or redacted data.','Compare quality, time saved and reviewer corrections against the baseline.');
 return {input,score,breakdown,recommendation,blockers,actions,handoff:{label:'Workflow Forge',url:SOURCES.stack+'/workflows/'}};
}
export const roadmap=[{stage:1,title:'Private prototype',detail:'Choose a recurring problem; use synthetic data.'},{stage:2,title:'Internal validation',detail:'Measure usefulness, errors, permissions and reliability.'},{stage:3,title:'Controlled pilot',detail:'Test with named, authorized participants where supported.'},{stage:4,title:'Public-ready product',detail:'Separate internal scope; test authorization, privacy and support.'},{stage:5,title:'Review and publication',detail:'Verify applicable requirements and seek review only if justified.'}];
export function distribution(model,raw){
 const input=validate(model,'distribution',raw),blockers=[],external=input.audience!=='internal';
 if(input.validated!=='yes')blockers.push('Validate a focused private prototype.');
 if(input.access!=='yes')blockers.push('Test backend authentication, authorization and data isolation.');
 if(input.consequential!=='no'&&input.oversight!=='yes')blockers.push('Define human approval and decision authority for consequential or uncertain actions.');
 if(external){
  if(input.demand!=='yes')blockers.push('Demonstrate demand from the intended external audience.');
  if(input.separation!=='yes')blockers.push('Separate the external product scope from internal materials and permissions.');
  if(input.support!=='yes')blockers.push('Prepare support, monitoring and privacy processes.');
  if(input.policy!=='yes')blockers.push('Verify applicable platform and account distribution requirements.');
 }
 if(input.proprietary==='unknown')blockers.push('Classify data and proprietary content before sharing.');
 const accessReady=input.access==='yes'&&(input.consequential==='no'||input.oversight==='yes')&&input.proprietary!=='unknown';
 const internalReady=input.validated==='yes'&&accessReady;
 const externalReady=internalReady&&input.demand==='yes'&&input.separation==='yes'&&input.support==='yes'&&input.policy==='yes';
 let recommendation,stage,reason;
 if(!internalReady){recommendation='Private prototype only';stage=input.validated==='yes'?2:1;reason='Keep the experiment restricted to synthetic or non-sensitive inputs until validation and controls are established.';}
 else if(!external){recommendation='Private / restricted operations';stage=2;reason='The capability is designed for internal value. Broader publication is optional.';}
 else if(!externalReady){recommendation='Prepare a controlled pilot';stage=input.demand==='yes'?3:2;reason='Do not expand access until the listed prerequisites are resolved. A controlled pilot is a next objective, not permission to share now.';}
 else if(input.audience==='partners'){recommendation='Controlled customer / partner distribution candidate';stage=3;reason='Use only supported access mechanisms with named authorized recipients. Confirm eligibility independently.';}
 else{recommendation='Public distribution candidate';stage=4;reason='External demand and stated controls justify evaluating submission. This is not platform approval or a security certification.';}
 return {input,recommendation,stage,reason,blockers,roadmap,actions:['Verify actual permissions and platform eligibility.','Separate internal and external release scopes.','Measure usage and maintenance load before expanding.'],handoff:{label:'Plugin Blueprint',url:SOURCES.stack+'/plugins/'}};
}
export function economics(raw){
 const {people,minutes,days,realization,rate,monthly,setup}=raw;
 const annualHours=people*minutes/60*days*realization/100,annualGross=annualHours*rate,annualOperating=monthly*12,annualNet=annualGross-annualOperating,firstYearNet=annualNet-setup,firstYearCost=annualOperating+setup;
 return {annualHours,annualGross,annualOperating,annualNet,firstYearNet,firstYearCost,paybackMonths:annualNet>0?setup/(annualNet/12):null,roi:firstYearCost>0?firstYearNet/firstYearCost*100:null,breakEvenMinutes:people*days*rate*realization>0?firstYearCost*60/(people*days*rate*realization/100):null};
}
export function valueScore(model,raw){
 const input=validate(model,'value',raw),e=economics(input);
 // Economics rating follows first-year value vs modeled cost. It is a heuristic, not a probability.
 const economicsRating=e.annualGross===0?0:e.firstYearCost===0?4:e.firstYearNet<0?1:e.firstYearNet===0?2:e.annualGross/e.firstYearCost<2?3:4;
 const {score,breakdown}=weighted({...input,economics:economicsRating},model.valueWeights);const blockers=[];
 if(Number(input.evidence)<2)blockers.push('Measure actual workflow benefit rather than relying on estimates.');
 if(Number(input.feasibility)<2)blockers.push('Confirm implementation feasibility and dependencies.');
 if(Number(input.maintenance)<2)blockers.push('Assign ownership and operating capacity.');
 if(e.firstYearNet<0)blockers.push('Modeled first-year capacity value is below costs. Reassess scope or justify non-financial value.');
 const recommendation=blockers.length?'Validate or narrow the business case':score>=model.thresholds.high?'Strong candidate for measured pilot':score>=model.thresholds.medium?'Conditional opportunity — collect evidence':'Defer or reconsider';
 return {input,...e,score,breakdown,recommendation,blockers,actions:['Confirm net time savings after review and correction.','Validate setup and ongoing expenses.','Record measurable business outcomes; do not count speculative revenue as realized savings.'],handoff:{label:'Stack Economics',url:SOURCES.stack+'/roi/'}};
}
export function assess(model,section,input){return ({discover:discovery,distribution,value:valueScore})[section](model,input);}
export function businessCase(model,inputs){
 const d=discovery(model,inputs.discover),a=distribution(model,inputs.distribution),v=valueScore(model,inputs.value);
 const cross=[];if(d.input.risk!=='low'&&a.input.consequential==='no')cross.push('Reconcile the discovery risk classification with the distribution answer about consequential actions.');
 if(d.input.risk==='high'&&a.input.oversight!=='yes')cross.push('High-risk discovery requires an explicit oversight plan.');
 if(d.input.risk!=='low'&&d.input.review!=='yes')cross.push('Discovery lacks a confirmed review plan.');
 if(d.input.risk==='high'&&a.input.proprietary==='no')cross.push('Confirm data classification; high-risk workflows may still require restricted data.');
 if(a.input.audience!=='internal'&&Number(v.input.demandValue)<2)cross.push('Distribution goal and value evidence need reconciliation: adoption or demand remains weak.');
 const blockers=[...new Set([...d.blockers,...a.blockers,...v.blockers,...cross])];
 const next=cross.length?'Reconcile assumptions before implementation':blockers.length?'Resolve prerequisites; plan a restricted validation pilot':'Proceed with a measured pilot, subject to independent review';
 return {name:d.input.name,discover:d,distribution:a,value:v,next,blockers,cross,actions:[...new Set([...d.actions,...a.actions,...v.actions])],handoffs:[d.handoff,a.handoff,v.handoff,{label:'Permission Guard',url:SOURCES.stack+'/permissions/'},{label:'Stack Readiness',url:SOURCES.stack+'/readiness/'}]};
}
export function makeReport(model,section,inputs){
 const result=section==='business-case'?businessCase(model,inputs):assess(model,section,inputs[section]);
 return {schemaVersion:VERSION,modelVersion:model.version,kind:'capability-lab-report',section,generatedAt:new Date().toISOString(),sourceUrls:[SOURCES.article,SOURCES.video],inputs:section==='business-case'?Object.fromEntries(SECTIONS.map(k=>[k,validate(model,k,inputs[k])])):{[section]:result.input},result,limitations:['Illustrative estimates and authored heuristics; not empirically calibrated.','Time-value equivalent is not cash savings or forecast revenue.','No security certification, compliance determination or platform approval.','Use non-sensitive inputs and validate real outcomes.','StackLab handoffs use manual transfer, not native workspace import.']};
}
export function importReport(model,data){
 if(!data||data.kind!=='capability-lab-report'||data.schemaVersion!==VERSION||!data.inputs||typeof data.inputs!=='object'||Array.isArray(data.inputs))throw Error('Choose a Capability Lab v1.0.0 JSON report.');
 const expected=data.section==='business-case'?SECTIONS:SECTIONS.includes(data.section)?[data.section]:[];
 if(!expected.length||Object.keys(data.inputs).length!==expected.length||!expected.every(k=>Object.hasOwn(data.inputs,k)))throw Error('Report section does not match its input data.');
 return Object.fromEntries(expected.map(k=>[k,validate(model,k,data.inputs[k])]));
}
const cleanMarkdown=x=>String(x).replace(/[\r\n]+/g,' ').replace(/[\\`*_{}\[\]<>|!#]/g,'\\$&');
export function markdown(report,model){
 const r=report.result,lines=['# Capability Lab — '+(r.name?cleanMarkdown(r.name):report.section),'','Model: '+report.modelVersion,'Generated: '+report.generatedAt,''];
 function part(k,x){lines.push('## '+({discover:'Capability Discovery',distribution:'Distribution Advisor',value:'Value Scorecard'})[k],`Recommendation: ${cleanMarkdown(x.recommendation)}`);if(x.score!==undefined)lines.push(`Planning score: ${x.score}/100 (heuristic)`);if(k==='distribution')lines.push(`Roadmap stage: ${x.stage}/5`,cleanMarkdown(x.reason));if(k==='value')lines.push(`Annual recovered hours: ${decimal(x.annualHours)}`,`Annual gross capacity value: ${money(x.annualGross)}`,`Annual net capacity value: ${money(x.annualNet)}`,`First-year net capacity value: ${money(x.firstYearNet)}`,`Value-based payback: ${x.paybackMonths===null?'Not reached':decimal(x.paybackMonths)+' months'}`,`First-year modeled ROI: ${x.roi===null?'N/A (zero modeled costs)':decimal(x.roi)+'%'}`);lines.push('','### Inputs');for(const f of model.fields[k]){const v=x.input[f.id];lines.push('- '+f.label+': '+cleanMarkdown(f.options?.find(o=>o.value===v)?.label??v));}if(x.breakdown){lines.push('','### Weighted factors');for(const b of x.breakdown)lines.push(`- ${b.key}: ${decimal(b.points)} of ${b.weight} points (rating ${b.rating}/4)`);}lines.push('','### Prerequisites',...(x.blockers.length?x.blockers.map(b=>'- '+cleanMarkdown(b)):['- No additional blockers flagged by this model. Independent review still required.']),'','### Next steps',...x.actions.map(b=>'- '+cleanMarkdown(b)),'',`Technical handoff: [${x.handoff.label}](${x.handoff.url})`,'');}
 if(report.section==='business-case'){lines.push('## Executive recommendation',cleanMarkdown(r.next),'','### Modeled economics',`Annual recovered hours: ${decimal(r.value.annualHours)}`,`First-year net capacity value: ${money(r.value.firstYearNet)}`,'Capacity value is an estimate, not guaranteed cash savings or revenue.','','### Evidence gaps',...r.blockers.map(x=>'- '+cleanMarkdown(x)),'- Confirm illustrative assumptions with measured outcomes.','','### Prioritized actions',...[...r.blockers.map(x=>'Resolve: '+x),...r.actions].map((x,i)=>`${i+1}. ${cleanMarkdown(x)}`),'','### Combined prerequisites',...(r.blockers.length?r.blockers.map(x=>'- '+cleanMarkdown(x)):['- No additional blockers flagged. Independent review required.']),'');SECTIONS.forEach(k=>part(k,r[k]));lines.push('## Technical handoffs',...r.handoffs.map(h=>`- [${h.label}](${h.url})`),'');}else part(report.section,r);
 lines.push('## Limitations',...report.limitations.map(x=>'- '+x),'','## Sources',...report.sourceUrls.map(x=>'- '+x),'');return lines.join('\n');
}
