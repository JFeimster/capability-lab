const header=document.querySelector('.cl-header');
if(header){
 const nav=header.querySelector('#cl-primary'),toggle=header.querySelector('.cl-mobile'),menus=[...header.querySelectorAll('.cl-menu')];
 const mobile=matchMedia('(max-width: 1100px)');
 const closeMenus=()=>menus.forEach(m=>m.open=false);
 function sync(){toggle.hidden=!mobile.matches;nav.hidden=mobile.matches&&toggle.getAttribute('aria-expanded')!=='true';if(!mobile.matches){toggle.setAttribute('aria-expanded','false');closeMenus()}}
 toggle.addEventListener('click',()=>{const next=toggle.getAttribute('aria-expanded')!=='true';toggle.setAttribute('aria-expanded',String(next));nav.hidden=!next;if(!next)closeMenus()});
 mobile.addEventListener('change',sync);sync();
 for(const menu of menus)menu.addEventListener('toggle',()=>{if(menu.open)for(const other of menus)if(other!==menu)other.open=false});
 document.addEventListener('pointerdown',e=>{if(!header.contains(e.target)){closeMenus();if(mobile.matches){nav.hidden=true;toggle.setAttribute('aria-expanded','false')}}});
 document.addEventListener('keydown',e=>{
 if(e.key==='Escape'){const open=menus.find(m=>m.open);if(open){open.open=false;open.querySelector('summary').focus()}else if(mobile.matches&&!nav.hidden){nav.hidden=true;toggle.setAttribute('aria-expanded','false');toggle.focus()}}
 if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'&&header.getClientRects().length){e.preventDefault();location.href='/resources/#resource-discovery'}
 });
}
