const el=(tag,text,cls)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e;};
const steps=[
 ['Discover','Define the recurring problem, owner and success measure. Start with an illustrative template or edit the example.'],
 ['Prioritize','Optional: compare opportunities, then select one for this case. To compare another capability, return to Discover and edit its definition. Skipping removes the comparison from this case.'],
 ['Evaluate','Review the illustrative economics and strategic ratings. Replace estimates with measured evidence when available.'],
 ['Distribute','Choose the audience and review access controls. Unknown answers remain unresolved prerequisites.'],
 ['Productize','Optional: assess commercial readiness independently. Skipping leaves productization unassessed.'],
 ['Review & Export','Review recommendations, assumptions and evidence gaps. Export a portable business case or copy a manual StackLab handoff.']
];
const required={0:'discover',2:'value',3:'distribution'};
export function createJourney({root,workspace,inputPanel,form,right,intelligence,collect,model,validate,showInputError,valid,status}){
 let index=0,furthest=0,reviewed=false;
 const completed=new Set(),skipped=new Set();let snapshot=JSON.stringify([collect(),intelligence.get()]);
 workspace.classList.add('guided-workspace');
 const nav=el('nav',undefined,'journey-nav');nav.setAttribute('aria-label','Business case steps');
 const progress=el('progress');progress.max=6;progress.setAttribute('aria-label','Completed business case steps');
 const progressText=el('p',undefined,'micro');progressText.setAttribute('role','status');
 const list=el('ol',undefined,'journey-steps'),tabs=[];
 for(const [i,[name]] of steps.entries()){
  const li=el('li'),b=el('button',undefined,'btn secondary small');b.type='button';b.addEventListener('click',()=>go(i));li.append(b);list.append(li);tabs.push(b);
 }
 nav.append(progressText,progress,list);root.prepend(nav);
 const title=el('h2',undefined,'journey-title');title.tabIndex=-1;title.id='journey-title';
 const description=el('p',undefined,'note');inputPanel.querySelector('.panel-band').textContent='Guided business case';
 form.before(title,description);form.setAttribute('aria-labelledby',title.id);
 const {discover,prioritize,productize,handoff}=intelligence.parts;
 form.querySelector('[data-journey-step="0"]').prepend(discover);
 form.append(prioritize,productize);
 const review=el('section');review.dataset.journeyStep='5';review.append(el('h3','Review your business case'),el('p','Illustrative inputs are estimates. Confirm ownership, evidence and prerequisites before implementation. Completion records your review in this open page; it is not an approval.','note'),handoff);
 form.append(review);intelligence.root.remove();
 const actions=el('div',undefined,'actions journey-actions');
 function button(text,fn){const b=el('button',text,'btn secondary small');b.type='button';b.addEventListener('click',fn);return b;}
 const previous=button('Previous',()=>go(index-1)),next=button('Next',advance),skip=button('Skip this optional step',()=>{intelligence.skip(index);skipped.add(index);completed.delete(index);reviewed=false;move(index+1);}),finish=button('Mark case reviewed',()=>{if(!checkAll())return;reviewed=true;for(const i of [0,2,3,5])completed.add(i);refresh();status.textContent='Business case reviewed. Download, print or copy your report. Independent review is still required.';});
 next.classList.add('primary');finish.classList.add('primary');actions.append(previous,skip,next,finish);form.after(actions);
 function check(i){
  if(required[i])try{validate(model,required[i],collect()[required[i]]);showInputError();return true;}catch(e){move(i);showInputError(e);document.getElementById(e.fieldId)?.focus();return false;}
  return true;
 }
 function checkAll(){for(const i of [0,2,3])if(!check(i))return false;const phase=intelligence.get();for(const i of [1,4])if(!skipped.has(i)&&!(i===1?phase.selectedOpportunityId:phase.productization)){move(i);status.textContent='Assess this optional step or explicitly skip it before marking the case reviewed.';return false;}return valid();}
 function advance(){
  if(!check(index))return;
  const phase=intelligence.get();
  if(index===1&&!phase.selectedOpportunityId||index===4&&!phase.productization){status.textContent=index===1?'Select an opportunity, or choose Skip this optional step.':'Assess productization, or choose Skip this optional step.';return;}
  skipped.delete(index);completed.add(index);move(index+1);
 }
 function go(i){if(i<0||i>furthest||i>5)return;if(i>index){for(let n=index;n<i;n++)if(!check(n))return;}move(i);}
 function move(i){index=Math.max(0,Math.min(5,i));furthest=Math.max(furthest,index);refresh();title.focus();}
 function refresh(){
  const updated=JSON.stringify([collect(),intelligence.get()]);if(updated!==snapshot){reviewed=false;completed.delete(5);snapshot=updated;}
  const phase=intelligence.get();
  if(phase.opportunities.length)skipped.delete(1);if(phase.productization)skipped.delete(4);
  if(!phase.selectedOpportunityId)completed.delete(1);
  if(!phase.productization)completed.delete(4);
  progress.value=completed.size+skipped.size;
  progressText.textContent=`Step ${index+1} of 6 · ${completed.size+skipped.size} complete or skipped${reviewed?' · Case reviewed':''}`;
  tabs.forEach((b,i)=>{b.textContent=`${i+1}. ${steps[i][0]}${[1,4].includes(i)?' (optional)':''} — ${skipped.has(i)?'Skipped':completed.has(i)?'Complete':i===index?'Current':'To review'}`;b.disabled=i>furthest;if(i===index)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current');});
  title.textContent=`${index+1}. ${steps[index][0]}`;description.textContent=steps[index][1];
  for(const part of form.querySelectorAll('[data-journey-step]'))part.hidden=Number(part.dataset.journeyStep)!==index;
  previous.disabled=index===0;skip.hidden=![1,4].includes(index);next.hidden=index===5;finish.hidden=index!==5;finish.disabled=reviewed||!valid();finish.textContent=reviewed?'Case reviewed':'Mark case reviewed';
  for(const part of right.querySelector('.panel-body').children)part.hidden=index!==5&&Number(part.dataset.resultStep)!==index;
  // Optional steps show their assessment beside their ratings without a misleading full-case preview.
  right.hidden=[1,4].includes(index);workspace.classList.toggle('optional-step',[1,4].includes(index));
 }
 function invalidate(from=index){reviewed=false;for(const i of [...completed])if(i>=from)completed.delete(i);skipped.delete(from);refresh();}
 refresh();return {next:advance,refresh,invalidate};
}
