// Early mode selection prevents flashing standalone navigation in widgets.
if(new URLSearchParams(location.search).get('embed')==='1'){
 document.documentElement.classList.add('embed-mode');
 const meta=document.createElement('meta');meta.name='robots';meta.content='noindex,follow';document.head.append(meta);
}
