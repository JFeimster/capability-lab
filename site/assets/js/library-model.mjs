export const PUBLIC_TEMPLATE_ID=/^[a-z][a-z0-9-]{1,79}$/;
export function validateTemplateId(value,templates){return typeof value==='string'&&PUBLIC_TEMPLATE_ID.test(value)&&Array.isArray(templates)&&templates.some(template=>template.id===value)?value:null;}
export function findPublicTemplate(value,templates){const id=validateTemplateId(value,templates);return id?templates.find(template=>template.id===id):null;}
export function filterTemplates(templates,{query='',industry='',objective='',risk=''}={}){
 const q=String(query).trim().toLocaleLowerCase();
 return templates.filter(template=>{
  if(industry&&template.industry!==industry)return false;
  if(objective&&template.discovery.objective!==objective)return false;
  if(risk&&template.discovery.risk!==risk)return false;
  if(!q)return true;
  const text=[template.id,template.industry,template.discovery.name,template.discovery.problem,template.discovery.objective,template.discovery.success,template.evidenceRequired,template.suggestedOwner,template.syntheticInputs,template.actionBoundary,...template.prerequisites].join(' ').toLocaleLowerCase();
  return text.includes(q);
 });
}
export function templateAssessmentUrl(id,templates){const known=validateTemplateId(id,templates);if(!known)throw new Error('Unknown public template ID.');const url=new URL('/discover/', 'https://capabilitylab.vercel.app');url.searchParams.set('templateId',known);return url.pathname+url.search;}
export function filterIndustryProfiles(profiles,query=''){
 const q=String(query).trim().toLocaleLowerCase();return profiles.filter(profile=>!q||[profile.id,profile.name,profile.description,profile.overview,...profile.challenges].join(' ').toLocaleLowerCase().includes(q));
}
