export async function copyText(text){
 try{
  await navigator.clipboard.writeText(text);
 }catch{
  throw Error('Clipboard unavailable. Select the text to copy it manually.');
 }
}
export function saveFile(name,text,type){const u=URL.createObjectURL(new Blob([text],{type}));const a=document.createElement('a');a.href=u;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),1000);}
