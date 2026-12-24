import assert from 'node:assert/strict';
import test from 'node:test';
import {chromium} from 'playwright';
import {startPreview} from '../../scripts/local-preview.mjs';

async function downloadBuffer(download){const stream=await download.createReadStream(),chunks=[];for await(const chunk of stream)chunks.push(chunk);return Buffer.concat(chunks);}
test('publisher profiles, local attribution, kit ZIP and portable brief work in-browser',{timeout:60_000},async t=>{
 const preview=await startPreview(),browser=await chromium.launch();t.after(()=>preview.stop());t.after(()=>browser.close());
 const page=await browser.newPage({viewport:{width:390,height:844},acceptDownloads:true});await page.goto(`${preview.origin}/publisher/`);await page.getByRole('heading',{name:'Individual tool cards'}).waitFor();
 await page.locator('#pub-tool').selectOption('value');await page.locator('#pub-channel').selectOption('article');
 assert.equal(await page.locator('#pub-height').inputValue(),'1200');assert.match(await page.locator('#pub-output').inputValue(),/max-width:940px/);assert.match(await page.locator('#pub-output').inputValue(),/max-height:1200px/);
 await page.locator('#pub-campaign').fill('winter-2026');assert.equal(new URL(await page.locator('#pub-open').getAttribute('href')).searchParams.get('utm_campaign'),'winter-2026');
 await page.locator('#pub-channel').selectOption('newsletter');await page.locator('#pub-height').fill('2500');assert.match(await page.locator('#pub-output').inputValue(),/height="2500"/);assert.match(await page.locator('#pub-output').inputValue(),/max-width:100%/);
 await page.locator('#pub-channel').selectOption('community');assert.equal(await page.locator('#pub-output').inputValue(),await page.locator('#pub-open').getAttribute('href'));
 const kitPromise=page.waitForEvent('download');await page.locator('[data-kit="discover"]').click();const kit=await kitPromise;assert.match(kit.suggestedFilename(),/capability-lab-discover-publisher-kit\.zip/);const bytes=await downloadBuffer(kit);assert.equal(bytes.readUInt32LE(0),0x04034b50);for(const name of ['README.txt','caption.txt','publisher-link.txt','publisher-card.svg','approved-article-cover.webp','capability-lab-screenshot.png'])assert(bytes.includes(Buffer.from(name)),name);
 await page.locator('#brief-name').fill('Synthetic planning brief');const briefPromise=page.waitForEvent('download');await page.locator('#brief-download').click();const briefDownload=await briefPromise;const brief=JSON.parse((await downloadBuffer(briefDownload)).toString('utf8'));assert.equal(brief.kind,'capability-implementation-brief');assert.equal(brief.capability.name,'Synthetic planning brief');assert.equal(brief.handoff.mode,'manual');
 const events=await page.evaluate(()=>JSON.parse(localStorage.getItem('capabilitylab-distribution-events-v1')));assert(events.some(e=>e.event==='download-kit'));assert(events.every(e=>!Object.hasOwn(e,'assessment')&&!Object.hasOwn(e,'email')));
});
