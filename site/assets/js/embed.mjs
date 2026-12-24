export const ORIGIN='https://capabilitylab.vercel.app';
export const HEIGHT_MESSAGE='CAPABILITYLAB_EMBED_HEIGHT';
export const keys=['utm_source','utm_medium','utm_campaign','utm_content','partner_id','source'];
export function cleanAttribution(input={}){return Object.fromEntries(keys.flatMap(k=>{const v=input instanceof URLSearchParams?input.get(k):input[k];return typeof v==='string'&&/^[a-z0-9][a-z0-9_-]{0,59}$/i.test(v)?[[k,v.toLowerCase()]]:[];}));}
export function trackedUrl(href,current=location.href){
 const source=new URL(current);
 const target=new URL(href,source);
 if(target.origin===source.origin){
  for(const [key,value] of Object.entries(cleanAttribution(source.searchParams))){
   if(!target.searchParams.has(key))target.searchParams.set(key,value);
  }
 }
 return target.href;
}
export function allowedParent(origin,childOrigin=ORIGIN,local=false){try{const u=new URL(origin);if(u.origin===childOrigin)return true;if(local&&['localhost','127.0.0.1'].includes(u.hostname)&&['http:','https:'].includes(u.protocol))return true;return u.protocol==='https:'&&(u.hostname==='distilledfunding.com'||['.distilledfunding.com','.wixsite.com','.wix.com'].some(s=>u.hostname.endsWith(s)));}catch{return false;}}
const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function buildEmbed(tool,channel,height,attribution={}){if(!tool||!/^\/(discover|distribution|value|business-case)\/$/.test(tool.path))throw Error('Choose a supported tool.');if(!Number.isInteger(height)||height<320||height>4000)throw Error('Height must be a whole number from 320 to 4000.');const channels={article:['wix','article'],community:['wix','community'],page:['wix','resource-page'],newsletter:['newsletter','email'],youtube:['youtube','video'],linkedin:['linkedin','social'],partner:['partner','referral']};if(!Object.hasOwn(channels,channel))throw Error('Choose a distribution channel.');const wix=channel==='article'||channel==='community'||channel==='page',effective=wix?Math.min(height,1200):height;const values=cleanAttribution({...attribution,utm_source:attribution.utm_source||channels[channel][0],utm_medium:attribution.utm_medium||channels[channel][1],utm_campaign:attribution.utm_campaign||'capability-lab',utm_content:attribution.utm_content||tool.id});const u=new URL(tool.path,ORIGIN);for(const [k,v] of Object.entries(values))u.searchParams.set(k,v);const link=u.href;u.searchParams.set('embed','1');return {link,embed:u.href,markup:`<iframe src="${escape(u.href)}" title="${escape(tool.name)}" width="100%" height="${effective}" loading="lazy" allow="clipboard-write" style="border:0;width:100%;max-width:${wix?'940px':'100%'};${wix?'margin:0 auto;':''}max-height:${wix?'1200px':'4000px'}"></iframe>\n<a href="${escape(link)}">Open ${escape(tool.name)} standalone</a>`,linkOnly:channel==='community',height:effective,maxWidth:wix?940:null};}
export function initEmbed(){
 const params=new URLSearchParams(location.search);for(const a of document.querySelectorAll('a[href]'))a.href=trackedUrl(a.href);
 if(params.get('embed')!=='1')return;const target=document.querySelector('#standalone')||document.querySelector('main');const a=document.createElement('a');a.href=trackedUrl(location.pathname);a.target='_blank';a.rel='noopener';a.className='embed-standalone';a.textContent='Open standalone tool ↗';target.prepend(a);
 if(window.parent===window)return;let parent;try{parent=new URL(document.referrer);}catch{return;}if(!allowedParent(parent.origin,location.origin,['localhost','127.0.0.1'].includes(location.hostname)))return;
 let last=0;const send=()=>{const height=Math.ceil(document.body.getBoundingClientRect().height);if(height>=100&&height<=30000&&height!==last){last=height;window.parent.postMessage({type:HEIGHT_MESSAGE,path:location.pathname,height},parent.origin);}};if('ResizeObserver'in window)new ResizeObserver(send).observe(document.body);window.addEventListener('load',send);send();
}
