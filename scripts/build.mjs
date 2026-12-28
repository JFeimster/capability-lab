import fs from 'node:fs/promises';
import {applyPlaybookArtwork} from './playbook-artwork.mjs';
import {applyNavigation} from './navigation.mjs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';
const root=fileURLToPath(new URL('../',import.meta.url));
const checked=spawnSync(process.execPath,[path.join(root,'scripts/validate.mjs')],{stdio:'inherit'});if(checked.status!==0)process.exit(checked.status??1);
const dist=path.join(root,'dist');
// Only this project's generated output may be replaced. Refuse symlink destination.
try{const st=await fs.lstat(dist);if(!st.isDirectory()||st.isSymbolicLink())throw Error('dist is not a normal directory. Refusing to replace it.');}catch(e){if(e.code!=='ENOENT')throw e;}
await fs.rm(dist,{recursive:true,force:true});await fs.cp(path.join(root,'site'),dist,{recursive:true,errorOnExist:true});
await applyNavigation(dist);
await applyPlaybookArtwork(dist);
console.log('Static public site staged to dist/. Source files, docs and tests are not deployed.');
