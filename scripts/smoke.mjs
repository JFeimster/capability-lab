import {spawn} from 'node:child_process';
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {fileURLToPath} from 'node:url';
import net from 'node:net';
const port=await new Promise((resolve,reject)=>{const s=net.createServer();s.on('error',reject);s.listen(0,'127.0.0.1',()=>{const p=s.address().port;s.close(()=>resolve(p));});});
const origin=`http://127.0.0.1:${port}`,child=spawn(process.execPath,[fileURLToPath(new URL('serve.mjs',import.meta.url))],{env:{...process.env,PORT:String(port)},stdio:['ignore','pipe','pipe']});
try{
 await Promise.race([once(child.stdout,'data'),new Promise((_,rej)=>setTimeout(()=>rej(Error('Preview startup timeout')),5000).unref()),once(child,'exit').then(()=>{throw Error('Preview exited early');})]);
 for(const route of ['/','/discover/','/distribution/','/value/','/business-case/','/resources/','/embed/','/privacy/','/distribution/?embed=1','/value/?embed=1','/discover/?embed=1','/business-case/?embed=1']){const r=await fetch(origin+route);assert.equal(r.status,200,route);assert.match(r.headers.get('content-type'),/text\/html/);assert(r.headers.get('content-security-policy').includes("frame-ancestors 'self'"));assert.equal(r.headers.get('x-content-type-options'),'nosniff');assert((await r.text()).includes('CAPABILITY//LAB'));}
 for(const route of ['/assets/css/core.css','/assets/js/engine.mjs','/assets/js/app.mjs','/assets/js/embed.mjs','/assets/js/export.mjs','/assets/js/embed-init.js','/data/assessment-model.json','/data/tools.registry.json','/assets/images/social-cover.png','/assets/images/article-cover.webp','/sitemap.xml','/robots.txt'])assert.equal((await fetch(origin+route)).status,200,route);
 assert.equal((await fetch(origin+'/not-a-tool/')).status,404);assert.equal((await fetch(origin+'/../package.json')).status,404);assert.equal((await fetch(origin+'/',{method:'POST'})).status,405);const redirect=await fetch(origin+'/discover',{redirect:'manual'});assert.equal(redirect.status,308);assert.equal(redirect.headers.get('location'),'/discover/');console.log('HTTP smoke passed: all eight page routes, four embed query routes, twelve supporting resources, CSP headers, path isolation, method restriction and redirect.');
}finally{child.kill();await once(child,'exit').catch(()=>{});}
