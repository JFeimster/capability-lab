import {filterTemplates} from './library-model.mjs';
const $=id=>document.getElementById(id),form=$('template-filters');
if(form){
 try{
  const response=await fetch('/data/industry-templates.v2.json');if(!response.ok)throw new Error('Template registry unavailable.');const registry=await response.json(),cards=[...document.querySelectorAll('[data-template-id]')];
  const search=$('template-search'),industry=$('template-industry'),objective=$('template-objective'),risk=$('template-risk'),count=$('template-count'),empty=$('template-empty');
  const knownIndustries=new Set(registry.industries.map(item=>item.id)),requestedIndustry=new URLSearchParams(location.search).get('industry');if(knownIndustries.has(requestedIndustry))industry.value=requestedIndustry;
  function update(){const visible=new Set(filterTemplates(registry.templates,{query:search.value,industry:industry.value,objective:objective.value,risk:risk.value}).map(item=>item.id));for(const card of cards)card.hidden=!visible.has(card.dataset.templateId);count.textContent=`${visible.size} of ${registry.templates.length} templates`;empty.hidden=visible.size!==0;}
  form.addEventListener('input',update);form.addEventListener('change',update);form.addEventListener('reset',()=>setTimeout(()=>{industry.value=knownIndustries.has(requestedIndustry)?requestedIndustry:'';update();},0));
  const anchor=location.hash.slice(1);if(anchor&&cards.some(card=>card.id===anchor))setTimeout(()=>document.getElementById(anchor)?.scrollIntoView({block:'start'}),0);update();
 }catch(error){const count=$('template-count');if(count)count.textContent='Search is unavailable. The full template list remains below.';console.error(error);}
}
