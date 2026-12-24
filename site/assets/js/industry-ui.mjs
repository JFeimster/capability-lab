import {filterIndustryProfiles} from './library-model.mjs';
const form=document.getElementById('industry-filter');
if(form){
 const input=document.getElementById('industry-search'),cards=[...document.querySelectorAll('[data-industry-card]')],count=document.getElementById('industry-count'),empty=document.getElementById('industry-empty');
 const profiles=cards.map(card=>({id:card.dataset.industryCard,name:card.querySelector('h2')?.textContent||'',description:card.querySelector('p')?.textContent||'',overview:card.textContent,challenges:[]}));
 const update=()=>{const ids=new Set(filterIndustryProfiles(profiles,input.value).map(profile=>profile.id));for(const card of cards)card.hidden=!ids.has(card.dataset.industryCard);count.textContent=`${ids.size} of ${cards.length} industry guides`;empty.hidden=ids.size!==0;};
 form.addEventListener('input',update);form.addEventListener('reset',()=>setTimeout(update,0));update();
}
