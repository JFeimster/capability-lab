import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import test from 'node:test';
import {chromium} from 'playwright';
import {startPreview} from '../../scripts/local-preview.mjs';

const next = page => page.getByRole('button', {name:'Next',exact:true}).click();
const step = (page,name) => page.getByRole('navigation',{name:'Business case steps'}).getByRole('button',{name:new RegExp(name)}).click();
async function review(page) {
  await next(page);
  await page.getByRole('button',{name:'Skip this optional step'}).click();
  await next(page);await next(page);
  await page.getByRole('button',{name:'Skip this optional step'}).click();
}
async function downloadReport(page) {
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', {name: 'Download .json', exact: true}).click()
  ]);
  const filename = download.suggestedFilename();
  assert.equal(filename, 'capability-lab-business-case.json');
  return {filename, report: JSON.parse(await readFile(await download.path(), 'utf8'))};
}

test('Phase 02 business case compares templates and restores a recalculated report at mobile width', {timeout: 60_000}, async t => {
  const preview = await startPreview();
  t.after(() => preview.stop());
  const browser = await chromium.launch();
  t.after(() => browser.close());

  const viewport = {width: 390, height: 844};
  const page = await browser.newPage({viewport});
  page.setDefaultTimeout(8_000);
  const url = `${preview.origin}/business-case/`;
  await page.goto(url);
  await page.keyboard.press('Tab');
  assert.equal(await page.locator(':focus').textContent(), 'Skip to content');
  await page.keyboard.press('Enter');
  assert.equal(await page.locator(':focus').getAttribute('id'), 'main');

  const selectWithLabel = (scope, text) => scope.locator('label').filter({
    has: page.getByText(text, {exact: true})
  }).locator('select');
  const template = selectWithLabel(page, 'Industry template');
  const discoverName = page.locator('#discover-name');
  const intelligence = page.locator('.input-panel');
  const add = page.getByRole('button', {name: 'Add current opportunity'});

  page.once('dialog', dialog => dialog.accept());
  await template.selectOption('customer-onboarding-guide');
  assert.equal(await discoverName.inputValue(), 'Customer onboarding guide');
  assert.equal(await page.locator('#discover-review').inputValue(), 'unknown');
  await page.getByText(/Illustrative template loaded/).waitFor();
  await discoverName.fill('Synthetic onboarding pilot');
  for (const field of ['clarity', 'data', 'owner']) {
    await page.locator(`#discover-${field}`).selectOption('3');
  }
  await page.locator('#discover-review').selectOption('yes');
  await next(page);
  for (const rating of ['impact', 'evidence', 'repeatability', 'feasibility', 'differentiation', 'ownership']) {
    await selectWithLabel(intelligence, new RegExp(`^${rating} \\(`)).first().selectOption('4');
  }
  await add.press('Enter');

  await step(page,'1. Discover');
  page.once('dialog', dialog => dialog.accept());
  await template.selectOption('proprietary-resource-navigator');
  assert.equal(await discoverName.inputValue(), 'Proprietary resource navigator');
  await discoverName.fill('Synthetic restricted navigator');
  await next(page);
  await add.click();

  const candidates = intelligence.getByRole('heading', {level: 4});
  assert.deepEqual(await candidates.allTextContents(), ['Synthetic onboarding pilot', 'Synthetic restricted navigator']);
  await intelligence.getByText('prioritize-pilot — 100/100; prerequisites met.').waitFor();
  await intelligence.getByText('resolve-prerequisites — 100/100; prerequisites unresolved.').waitFor();

  page.once('dialog', dialog => dialog.accept());
  await intelligence.locator('.notice').filter({hasText: 'Synthetic onboarding pilot'})
    .getByRole('button', {name: 'Select for business case'}).click();
  assert.equal(await discoverName.inputValue(), 'Synthetic onboarding pilot');

  await next(page);await next(page);
  await page.locator('#distribution-audience').selectOption('public');
  await next(page);
  for (const rating of ['adoption', 'repeatability', 'external Demand', 'differentiation', 'support Readiness', 'maintenance Economics']) {
    await selectWithLabel(intelligence, new RegExp(`^${rating} \\(`)).last().selectOption('4');
  }
  await page.getByRole('button', {name: 'Assess productization'}).click();
  await intelligence.getByText(/remain-restricted — 100\/100; distribution gates unresolved/).waitFor();
  await step(page,'4. Distribute');
  for (const field of ['validated', 'demand', 'access', 'separation', 'support', 'policy']) {
    await page.locator(`#distribution-${field}`).selectOption('yes');
  }
  await page.locator('#distribution-proprietary').selectOption('no');
  await page.locator('#distribution-consequential').selectOption('no');
  await next(page);
  await page.getByRole('button', {name: 'Assess productization'}).click();
  await intelligence.getByText(/external-candidate — 100\/100; distribution gates met/).waitFor();
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth));

  await next(page);
  const {filename, report} = await downloadReport(page);
  assert.equal(report.schemaVersion, '2.0.0');
  assert.equal(report.phase02.opportunities.length, 2);
  assert.equal(report.phase02.selectedOpportunityId, report.phase02.opportunities[0].id);
  assert.equal(report.result.phase02.productization.decision, 'external-candidate');

  const restored = await browser.newPage({viewport});
  restored.setDefaultTimeout(8_000);
  await restored.goto(url);
  await restored.getByLabel('Import Capability Lab JSON report').setInputFiles({
    name: filename,
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify({...report, result: {tampered: true}}))
  });
  await restored.getByRole('status').filter({hasText: 'Imported valid inputs. Results recalculated locally.'}).waitFor();
  assert.equal(await restored.locator('#discover-name').inputValue(), 'Synthetic onboarding pilot');

  await next(restored);await next(restored);await next(restored);await next(restored);await next(restored);
  const {report: exportedAgain} = await downloadReport(restored);
  assert.deepEqual(exportedAgain.inputs, report.inputs);
  assert.deepEqual(exportedAgain.phase02, report.phase02);
  assert.deepEqual(exportedAgain.result, report.result);
});

test('guided steps validate, skip, edit, explicitly restore, print and recover from invalid imports', {timeout:60_000}, async t=>{
 const preview=await startPreview();t.after(()=>preview.stop());
 const browser=await chromium.launch();t.after(()=>browser.close());
 const page=await browser.newPage({viewport:{width:1280,height:900}});page.setDefaultTimeout(8000);
 await page.goto(`${preview.origin}/business-case/?embed=1`);
 assert.equal(await page.locator('.topbar').isVisible(),false);
 await page.locator('#discover-name').fill('');
 await next(page);
 assert.equal(await page.locator(':focus').getAttribute('id'),'discover-name');
 assert.equal(await page.locator('#discover-name').getAttribute('aria-invalid'),'true');
 await page.locator('#discover-name').fill('Synthetic guided case');
 await page.getByRole('button',{name:'Next',exact:true}).press('Enter');
 await next(page);
 await page.getByRole('status').filter({hasText:'Select an opportunity, or choose Skip'}).waitFor();
 await page.getByRole('button',{name:'Skip this optional step'}).click();
 await page.locator('#value-people').fill('1.5');await next(page);
 assert.equal(await page.locator(':focus').getAttribute('id'),'value-people');
 await page.locator('#value-people').fill('12');await next(page);await next(page);
 await page.getByRole('button',{name:'Skip this optional step'}).click();
 await page.getByText('Opportunity comparison: unassessed / skipped. Productization: unassessed / skipped.',{exact:true}).waitFor();
 await page.getByText('Review all input assumptions',{exact:true}).click();
 assert.ok((await page.locator('.result-panel details').first().textContent()).includes('Synthetic guided case'));
 await page.getByRole('button',{name:'Mark case reviewed'}).click();
 await page.getByRole('button',{name:'Case reviewed',exact:true}).waitFor();
 const original=(await downloadReport(page)).report;
 const [md]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:'Download .md',exact:true}).click()]);
 const markdown=await readFile(await md.path(),'utf8');assert.match(markdown,/Executive recommendation/);assert.match(markdown,/Productization: unassessed \/ skipped/);
 await page.evaluate(()=>{window.print=()=>{window.printRequested=true;};});
 await page.getByRole('button',{name:'Print / PDF'}).click();assert.equal(await page.evaluate(()=>window.printRequested),true);
 assert.equal(original.schemaVersion,'1.0.0');assert.equal(original.phase02,undefined);
 await page.getByRole('button',{name:'Save session draft'}).click();
 await page.reload();assert.notEqual(await page.locator('#discover-name').inputValue(),'Synthetic guided case');
 await page.getByRole('button',{name:'Restore session draft'}).click();
 assert.equal(await page.locator('#discover-name').inputValue(),'Synthetic guided case');
 await review(page);
 assert.equal(await page.getByRole('button',{name:'Mark case reviewed'}).isEnabled(),true);
 await step(page,'1. Discover');
 await page.locator('#discover-name').fill('Edited guided case');
 await step(page,'6. Review');
 assert.equal(await page.getByRole('button',{name:'Mark case reviewed'}).isEnabled(),true);
 assert.equal((await downloadReport(page)).report.inputs.discover.name,'Edited guided case');
 await page.emulateMedia({media:'print'});
 assert.equal(await page.getByRole('heading',{name:'Modeled economics and planning scores',exact:true}).isVisible(),true);
 assert.equal(await page.locator('.journey-nav').isVisible(),false);
 assert.equal(await page.getByRole('heading',{name:'Evidence gaps',exact:true}).isVisible(),true);
 await page.emulateMedia({media:'screen'});
 await page.getByLabel('Import Capability Lab JSON report').setInputFiles({name:'invalid.json',mimeType:'application/json',buffer:Buffer.from('{')});
 await page.getByRole('status').filter({hasText:'Import failed:'}).waitFor();
 assert.equal((await downloadReport(page)).report.inputs.discover.name,'Edited guided case');
 await page.getByLabel('Import Capability Lab JSON report').setInputFiles('tests/fixtures/reports/synthetic-v1-business-case.json');
 await page.getByRole('status').filter({hasText:'Imported valid inputs.'}).waitFor();
 assert.equal((await downloadReport(page)).report.schemaVersion,'1.0.0');
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
});

test('v2 sessions, earlier assumption edits, compatibility export and denied storage retain local reports', {timeout:60_000}, async t=>{
 const preview=await startPreview();t.after(()=>preview.stop());const browser=await chromium.launch();t.after(()=>browser.close());
 const page=await browser.newPage({viewport:{width:390,height:844}});page.setDefaultTimeout(8000);
 await page.goto(`${preview.origin}/business-case/`);
 await page.getByLabel('Import Capability Lab JSON report').setInputFiles('tests/fixtures/reports/synthetic-v2-business-case.json');
 await page.getByRole('status').filter({hasText:'Imported valid inputs.'}).waitFor();
 await page.getByRole('button',{name:'Save session draft'}).click();await page.reload();
 await page.getByRole('button',{name:'Restore session draft'}).click();
 await page.getByRole('status').filter({hasText:'Restored Phase 02 session draft.'}).waitFor();
 await next(page);await next(page);await next(page);await next(page);await next(page);
 assert.equal((await downloadReport(page)).report.schemaVersion,'2.0.0');
 const [v1]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:'Download v1 compatibility JSON'}).click()]);
 assert.equal(JSON.parse(await readFile(await v1.path(),'utf8')).schemaVersion,'1.0.0');
 await step(page,'3. Evaluate');await page.locator('#value-minutes').fill('15');await step(page,'6. Review');
 const edited=(await downloadReport(page)).report;assert.equal(edited.phase02.productization,null);
 await step(page,'1. Discover');await page.locator('#discover-name').fill('Revised synthetic assumption');await step(page,'6. Review');
 assert.equal((await downloadReport(page)).report.phase02.selectedOpportunityId,null);
 const denied=await browser.newPage();denied.setDefaultTimeout(8000);
 await denied.addInitScript(()=>Object.defineProperty(window,'sessionStorage',{get(){throw new DOMException('Denied','SecurityError');}}));
 await denied.goto(`${preview.origin}/business-case/`);await review(denied);
 await denied.getByRole('button',{name:'Save session draft'}).click();
 await denied.getByRole('status').filter({hasText:'Session storage unavailable.'}).waitFor();
 assert.equal((await downloadReport(denied)).report.schemaVersion,'1.0.0');
});
