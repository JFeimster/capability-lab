import {phaseReport,importPortable,emptyPhase} from './phase02.mjs';
import {createIntelligence} from './intelligence-ui.mjs';
import {SECTIONS,defaults,makeReport,importReport,markdown,money,decimal} from './engine.mjs';
import {initEmbed,buildEmbed,trackedUrl} from './embed.mjs';
import {copyText,saveFile} from './export.mjs';
const $=id=>document.getElementById(id);
const el=(tag,text,cls)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=String(text);if(cls)e.className=cls;return e;};
const page=document.body.dataset.page;
const sections={discover:'Capability Discovery',distribution:'Private vs Public Advisor',value:'Capability Value Scorecard'};
const sessionKey='capability-lab-session-v1';
initEmbed();for(const a of document.querySelectorAll('nav a'))if(new URL(a.href).pathname===location.pathname)a.setAttribute('aria-current','page');
async function load(name){const r=await fetch('/data/'+name);if(!r.ok)throw Error('Could not load '+name+'.');return r.json();}
function btn(label,fn,primary=false){const b=el('button',label,'btn '+(primary?'primary':'secondary')+' small');b.type='button';b.addEventListener('click',fn);return b;}
function link(label,url){const a=el('a',label,'btn secondary small');a.href=trackedUrl(url);return a;}
function panel(title){const p=el('section',undefined,'panel'),head=el('h2',title,'panel-band'),body=el('div',undefined,'panel-body');p.append(head,body);return {p,body};}
function field(f,k,value){
 const id=k+'-'+f.id,label=el('label',undefined,'field'+(f.type==='textarea'?' wide':''));
 const caption=el('span',f.label);
 caption.id=id+'-label';
 label.htmlFor=id;
 label.append(caption);
 let input;
 if(f.type==='select'){
  input=el('select');
  for(const o of f.options){
   const option=el('option',o.label);
   option.value=o.value;
   input.append(option);
  }
 }else if(f.type==='textarea'){
  input=el('textarea');
  input.rows=3;
  input.maxLength=f.maxLength;
 }else{
  input=el('input');
  input.type=f.type;
  if(f.type==='number'){
   input.min=f.min;
   input.max=f.max;
   // Preserve fractional values accepted by the calculator and existing reports.
   input.step=f.step===1?'1':'any';
   input.inputMode=f.step===1?'numeric':'decimal';
  }else input.maxLength=f.maxLength;
 }
 input.id=id;
 input.required=true;
 input.value=value;
 input.setAttribute('aria-labelledby',caption.id);
 label.append(input);
 if(f.help){
  const help=el('small',f.help);
  help.id=id+'-help';
  input.setAttribute('aria-describedby',help.id);
  label.append(help);
 }
 return label;
}
function metric(label,value,primary=false){const d=el('div',undefined,'metric'+(primary?' primary':''));d.append(el('span',label),el('strong',value));return d;}
function metricGrid(items){const g=el('div',undefined,'metric-grid');items.forEach(([k,v],i)=>g.append(metric(k,v,i<2)));return g;}
function bullets(items){const ul=el('ul');for(const x of items)ul.append(el('li',x));return ul;}
function verdict(text,reason){const d=el('div',undefined,'verdict');d.append(el('span','RECOMMENDED PATH','micro'),el('strong',text));if(reason)d.append(el('p',reason,'note'));return d;}
function blockers(items){const a=el('div',undefined,items.length?'alert':'notice');a.append(el('h3',items.length?'Prerequisites / flags':'Independent review'));a.append(items.length?bullets(items):el('p','No additional flags in this model. This is not a security or platform approval determination.','note'));return a;}
function factors(r){const d=el('div');d.append(el('h3','Score breakdown'));for(const b of r.breakdown){const row=el('div',undefined,'bar-row'),lab=el('div',undefined,'bar-label'),pr=el('progress');lab.append(el('span',b.key.replace(/([A-Z])/g,' $1')),el('strong',decimal(b.points)+' / '+b.weight));pr.max=b.weight;pr.value=b.points;pr.setAttribute('aria-label',b.key+' weighted points');row.append(lab,pr);d.append(row);}d.append(el('p','Author-defined weights, not an empirical success probability.','note'));return d;}
function resultSection(k,r){const sec=el('section');sec.append(el('h3',sections[k]),verdict(r.recommendation,r.reason));if(k==='discover')sec.append(metricGrid([['Planning score',r.score+'/100'],['Objective',r.input.objective]]),factors(r));if(k==='distribution'){sec.append(metricGrid([['Roadmap stage',r.stage+' / 5'],['Intended audience',r.input.audience]]));const ol=el('ol',undefined,'roadmap');for(const step of r.roadmap){const li=el('li');const b=el('b',String(step.stage).padStart(2,'0'));const text=el('div');text.append(el('strong',step.title+(step.stage===r.stage?' — Current planning stage':'')),el('p',step.detail,'note'));li.append(b,text);ol.append(li);}sec.append(ol);}if(k==='value'){sec.append(metricGrid([['Planning score',r.score+'/100'],['Annual hours recovered',decimal(r.annualHours)],['Annual gross capacity value',money(r.annualGross)],['Annual net capacity value',money(r.annualNet)],['First-year net capacity',money(r.firstYearNet)],['First-year modeled cost',money(r.firstYearCost)],['Value-based payback',r.paybackMonths===null?'Not reached':decimal(r.paybackMonths)+' months'],['First-year modeled ROI',r.roi===null?'N/A':decimal(r.roi)+'%'],['Break-even min/user/day',r.breakEvenMinutes===null?'N/A':decimal(r.breakEvenMinutes)]]),el('p','Value of recovered capacity, not guaranteed cash savings or revenue. Estimates assume consistent utilization. Break-even includes year-one setup and operating cost.','note'),factors(r));}sec.append(blockers(r.blockers),el('h3','Next steps'),bullets(r.actions),link('Open '+r.handoff.label+' ↗',r.handoff.url),el('p','Manual handoff: copy or download your brief and use it in the linked tool. No data is sent.','note'));return sec;}
async function mountTools(){
 const [model,examples,templates,opp,prod,handoffs]=await Promise.all(['assessment-model.json','use-cases.json','industry-templates.v2.json','opportunity-model.v1.json','productization-model.v1.json','handoff.registry.json'].map(load));const active=page==='business-case'?SECTIONS:[page];const root=$('tool-app');let current=null;
 const left=el('div',undefined,'input-panel'),right=panel('Live business intelligence'),workspace=el('div',undefined,'workspace');right.p.classList.add('result-panel');workspace.append(left,right.p);root.replaceChildren(workspace);
 const inputPanel=panel('Assessment inputs'),form=el('form');form.addEventListener('submit',e=>{e.preventDefault();render();});inputPanel.body.append(form);left.append(inputPanel.p);
 const controls=el('div',undefined,'actions toolbar'),status=el('p',undefined,'status'),err=el('span',undefined,'error');status.setAttribute('role','status');err.setAttribute('role','alert');err.id='input-error';left.append(controls,status,err);
 const exportBar=el('div',undefined,'actions');const reportBox=el('pre',undefined,'report-preview');reportBox.tabIndex=0;reportBox.setAttribute('aria-label','Generated Markdown report');const expStatus=el('p',undefined,'status');expStatus.setAttribute('role','status');
 let invalidInput=null,originalDescription=null,intelligence=null;
 function showInputError(error){
  const input=error?.fieldId?$(error.fieldId):null;
  if(input!==invalidInput){
   if(invalidInput){
    invalidInput.removeAttribute('aria-invalid');
    if(originalDescription)invalidInput.setAttribute('aria-describedby',originalDescription);
    else invalidInput.removeAttribute('aria-describedby');
   }
   invalidInput=input;
   if(input){
    originalDescription=input.getAttribute('aria-describedby');
    input.setAttribute('aria-invalid','true');
    input.setAttribute('aria-describedby',[originalDescription,err.id].filter(Boolean).join(' '));
    input.closest('.field').append(err);
   }else status.after(err);
  }
  err.textContent=error?.message??'';
 }
 function collect(){return Object.fromEntries(active.map(k=>[k,Object.fromEntries(model.fields[k].map(f=>[f.id,$(k+'-'+f.id).value]))]));}
 function fill(inputs){for(const k of active)if(inputs[k])for(const f of model.fields[k])$(k+'-'+f.id).value=inputs[k][f.id];render();}
 for(const k of active){const sec=el('section',undefined,'form-section'),h=el('h3');h.append(el('span',String(SECTIONS.indexOf(k)+1).padStart(2,'0')+' / INPUTS'),document.createTextNode(sections[k]));sec.append(h);if(k==='discover'){const label=el('label',undefined,'field');label.htmlFor='example';label.append(el('span','Load an illustrative use case'));const sel=el('select');sel.id='example';const prompt=el('option','Choose an example…');prompt.value='';sel.append(prompt);examples.examples.forEach((x,i)=>{const o=el('option',x.name);o.value=String(i);sel.append(o);});sel.addEventListener('change',()=>{if(sel.value!==''){const x=examples.examples[Number(sel.value)];if(!confirm('Replace the current discovery inputs with this example?')){sel.value='';return;}if(intelligence)intelligence.set(emptyPhase());fill({discover:{...defaults(model,'discover'),...x,review:'unknown'},...(page==='business-case'?{distribution:Object.fromEntries(model.fields.distribution.map(f=>[f.id,f.id==='audience'?'internal':'unknown'])),value:defaults(model,'value')}:{})});sel.value='';status.textContent='Example loaded. Review all assumptions before exporting.';}});label.append(sel);sec.append(label);if(page==='discover'){const tlabel=el('label',undefined,'field'),ts=el('select');tlabel.append(el('span','Industry template'),ts);const prompt=el('option','Choose an illustrative template…');prompt.value='';ts.append(prompt);for(const t of templates.templates){const o=el('option',t.industry+' — '+t.discovery.name);o.value=t.id;ts.append(o);}ts.addEventListener('change',()=>{const t=templates.templates.find(x=>x.id===ts.value);if(t&&confirm('Replace current discovery inputs with this illustrative template?')){fill({discover:{...defaults(model,'discover'),...t.discovery,review:'unknown'}});status.textContent='Illustrative template: '+t.evidenceRequired+'; '+t.actionBoundary;}ts.value='';});sec.append(tlabel);}}const grid=el('div',undefined,'fields');for(const f of model.fields[k])grid.append(field(f,k,f.default));sec.append(grid);form.append(sec);}
 function reportMarkdown(){let output=markdown(current,model);if(current.phase02){const p=current.result.phase02;const safe=x=>String(x).replace(/[\\`*_{}\[\]<>|!#\r\n]/g,' ');output+='\n## Capability intelligence\n\n'+p.opportunities.map(x=>'- '+safe(x.candidate.discover.name)+': '+x.decision+' — '+x.score+'/100; '+x.breakdown.map(b=>b.key+' '+b.rating+'/4').join(', ')).join('\n')+'\n\nProductization: '+(p.productization?p.productization.decision+' — '+p.productization.score+'/100; '+p.productization.breakdown.map(b=>b.key+' '+b.rating+'/4').join(', ')+'; distribution gates '+(p.productization.distributionGatesMet?'met':'unresolved'):'unassessed')+'\n';}return output;}
 if(page==='business-case'){intelligence=createIntelligence({model,templates,opp,prod,handoffs,collect,fill,update:render,status});left.append(intelligence.root);}
 const copy=btn('Copy Markdown',async()=>{try{if(!current)return;await copyText(reportMarkdown());expStatus.textContent='Markdown copied.';}catch(e){expStatus.textContent=e.message;}},true);const md=btn('Download .md',()=>{if(current)saveFile('capability-lab-'+page+'.md',reportMarkdown(),'text/markdown;charset=utf-8');});const json=btn('Download .json',()=>{if(current)saveFile('capability-lab-'+page+'.json',JSON.stringify(current,null,2)+'\n','application/json;charset=utf-8');});const print=btn('Print / PDF',()=>{if(current)window.print();});exportBar.append(copy,md,json,print);if(page==='business-case')exportBar.append(btn('Download v1 compatibility JSON',()=>{if(current){const v1=makeReport(model,'business-case',collect());saveFile('capability-lab-v1.json',JSON.stringify(v1,null,2)+'\n','application/json;charset=utf-8');}}));
 const buttons=[copy,md,json,print];
 function render(){try{const inputs=collect();current=makeReport(model,page,inputs);if(page==='business-case'&&intelligence){const phase=intelligence.get();if(phase.opportunities.length||phase.productization)current=phaseReport(model,opp,prod,templates,inputs,phase);}showInputError();const r=current.result;right.body.replaceChildren();if(page==='business-case'){const summary=el('section');summary.append(el('h3',r.name),verdict(r.next),metricGrid([['Discovery score',r.discover.score+'/100'],['Value score',r.value.score+'/100'],['Annual hours recovered',decimal(r.value.annualHours)],['First-year net capacity',money(r.value.firstYearNet)]]),blockers(r.blockers),el('h3','Distribution recommendation'),el('p',r.distribution.recommendation),el('h3','Implementation resources'));const links=el('div',undefined,'actions');r.handoffs.forEach(h=>links.append(link(h.label+' ↗',h.url)));summary.append(links);right.body.append(summary);SECTIONS.forEach(k=>right.body.append(resultSection(k,r[k])));if(current.phase02){const intel=el('section');intel.append(el('h3','Capability intelligence'));for(const item of r.phase02.opportunities)intel.append(el('p',item.candidate.discover.name+': '+item.decision+' — '+item.score+'/100'),factors(item));if(r.phase02.productization)intel.append(el('h3','Productization'),el('p',r.phase02.productization.decision+' — '+r.phase02.productization.score+'/100; distribution gates '+(r.phase02.productization.distributionGatesMet?'met':'unresolved')),factors(r.phase02.productization));else intel.append(el('p','Productization unassessed.'));right.body.append(intel);}}else right.body.append(resultSection(page,r));reportBox.textContent=reportMarkdown();const details=el('details');details.append(el('summary','Preview full Markdown report'),reportBox);right.body.append(el('section'));const bottom=right.body.lastElementChild;bottom.append(el('h3','Portable report'),exportBar,expStatus,details,el('p','JSON exports contain input assumptions and results. They can be re-imported here; StackLab uses a separate native workspace format.','note'));buttons.forEach(b=>b.disabled=false);}catch(e){current=null;buttons.forEach(b=>b.disabled=true);showInputError(e);right.body.replaceChildren(el('p','Correct the highlighted input values to calculate a valid report.','notice'));}}
 // A second render on blur can detach export buttons before their click fires.
 form.addEventListener('input',()=>{if(intelligence)intelligence.reconcile();render();});
 controls.append(btn('Reset example',()=>{if(intelligence)intelligence.set(emptyPhase());fill(Object.fromEntries(active.map(k=>[k,defaults(model,k)])));status.textContent='Illustrative values restored. Saved draft unchanged.';}));
 const save=btn('Save session draft',()=>{if(!current){status.textContent='Correct inputs before saving.';return;}try{let old={};const raw=sessionStorage.getItem(sessionKey);if(raw){const parsed=JSON.parse(raw);if(parsed&&typeof parsed==='object'&&!Array.isArray(parsed))for(const k of SECTIONS)if(parsed[k]){try{old[k]=importReport(model,{kind:'capability-lab-report',schemaVersion:'1.0.0',section:k,inputs:{[k]:parsed[k]}})[k];}catch{}}}sessionStorage.setItem(sessionKey,JSON.stringify({...old,...current.inputs}));if(page==='business-case'){if(current.schemaVersion==='2.0.0')sessionStorage.setItem('capability-lab-session-v2',JSON.stringify(current));else sessionStorage.removeItem('capability-lab-session-v2');}status.textContent='Saved in this browser tab session only. Open Business Case to combine saved modules.';}catch{status.textContent='Session storage unavailable. Download JSON and import in Business Case instead.';}});controls.append(save,btn('Restore session draft',()=>{try{const raw=sessionStorage.getItem(sessionKey);if(!raw)throw Error('No saved draft in this session.');const parsed=JSON.parse(raw),valid={};if(page==='business-case'){const v2=sessionStorage.getItem('capability-lab-session-v2');if(v2){const restored=importPortable(model,opp,prod,templates,JSON.parse(v2));let changed=false;for(const k of SECTIONS)if(parsed[k]){const moduleInput=importReport(model,{kind:'capability-lab-report',schemaVersion:'1.0.0',section:k,inputs:{[k]:parsed[k]}})[k];if(JSON.stringify(moduleInput)!==JSON.stringify(restored.inputs[k]))changed=true;restored.inputs[k]=moduleInput;}if(changed){restored.phase.selectedOpportunityId=null;restored.phase.productization=null;}intelligence.set(restored.phase);fill(restored.inputs);status.textContent=changed?'Restored merged session; selection and productization cleared for review.':'Restored Phase 02 session draft.';return;}}for(const k of active)if(parsed[k])Object.assign(valid,importReport(model,{kind:'capability-lab-report',schemaVersion:'1.0.0',section:k,inputs:{[k]:parsed[k]}}));if(!Object.keys(valid).length)throw Error('No saved draft for this module.');if(intelligence)intelligence.set(emptyPhase());fill(valid);status.textContent='Restored '+Object.keys(valid).map(k=>sections[k]).join(', ')+'. Other fields remain unchanged.';}catch(e){status.textContent=e.message;}}),btn('Clear session draft',()=>{try{sessionStorage.removeItem(sessionKey);sessionStorage.removeItem('capability-lab-session-v2');status.textContent='Saved session draft cleared. Current form values remain.';}catch{status.textContent='Session storage unavailable.';}}));
 if(page!=='business-case')controls.append(link('Open Business Case →','/business-case/'));
 const importLabel=el('label',undefined,'field wide');importLabel.htmlFor='report-import';importLabel.append(el('span','Import Capability Lab JSON report'));const file=el('input');file.id='report-import';file.type='file';file.accept='.json,application/json';importLabel.append(file,el('small','Imports matching inputs only. Existing fields for other modules are preserved. No uploaded files leave the browser.'));left.append(importLabel);file.addEventListener('change',async()=>{try{const f=file.files[0];if(!f)return;if(f.size>1048576)throw Error('Report exceeds 1 MiB.');const parsed=JSON.parse(await f.text());const imported=importPortable(model,opp,prod,templates,parsed),valid=imported.inputs;if(!active.some(k=>valid[k]))throw Error('This report belongs to a different module. Import it in Business Case.');if(intelligence){if(parsed.section==='business-case')intelligence.set(imported.phase??emptyPhase());else {const previous=intelligence.get();intelligence.set({...previous,selectedOpportunityId:null,productization:null});}}fill(valid);status.textContent='Imported valid inputs. Results recalculated locally.';}catch(e){status.textContent='Import failed: '+e.message;}finally{file.value='';}});
 render();
}
async function mountEmbed(){const registry=await load('tools.registry.json'),root=$('embed-app'),p=panel('Embed configuration');root.replaceChildren(p.p);const form=el('div',undefined,'fields'),tool=el('select'),channel=el('select'),height=el('input');height.type='number';height.min=320;height.max=4000;height.step=1;height.value=registry.tools[0].height;registry.tools.forEach(t=>{const o=el('option',t.name);o.value=t.id;tool.append(o);});for(const [value,label] of Object.entries({article:'Wix blog article',page:'Wix page',community:'Wix community (link only)',newsletter:'Newsletter',linkedin:'LinkedIn',youtube:'YouTube',partner:'Partner page'})){const o=el('option',label);o.value=value;channel.append(o);}for(const [id,label,input] of [['embed-tool','Tool',tool],['embed-channel','Channel',channel],['embed-height','Iframe height (px)',height]]){input.id=id;const l=el('label',undefined,'field');l.htmlFor=id;l.append(el('span',label),input);form.append(l);}const out=el('textarea');out.readOnly=true;out.id='embed-code';out.className='embed-output';out.setAttribute('aria-label','Generated embed HTML or link');const status=el('p',undefined,'status');status.setAttribute('role','status');const standalone=el('a','Open generated destination ↗','btn secondary small');standalone.target='_blank';standalone.rel='noopener';let result;const copy=btn('Copy output',async()=>{try{if(!result)return;await copyText(out.value);status.textContent='Copied.';}catch(e){status.textContent=e.message;}},true);const linkCopy=btn('Copy tracked link',async()=>{try{if(!result)return;await copyText(result.link);status.textContent='Link copied.';}catch(e){status.textContent=e.message;}});function update(){try{result=buildEmbed(registry.tools.find(t=>t.id===tool.value),channel.value,Number(height.value));out.value=result.linkOnly?result.link:result.markup;standalone.href=result.link;standalone.hidden=false;copy.disabled=linkCopy.disabled=false;status.textContent=result.linkOnly?'Community: use a link or linked artwork.':'Preview the actual deployed host and resize the Wix outer frame as needed.';}catch(e){result=null;out.value='';standalone.hidden=true;copy.disabled=linkCopy.disabled=true;status.textContent=e.message;}}tool.addEventListener('change',()=>{height.value=registry.tools.find(t=>t.id===tool.value).height;update();});channel.addEventListener('change',update);height.addEventListener('input',update);const actions=el('div',undefined,'actions');actions.append(copy,linkCopy,standalone);p.body.append(form,out,actions,status);update();}
try{if(SECTIONS.includes(page)||page==='business-case')await mountTools();else if(page==='embed')await mountEmbed();}catch(e){const box=$('load-error');if(box){box.hidden=false;box.textContent='Unable to initialize: '+e.message+' Start the local HTTP server and reload.';}console.error(e);}
