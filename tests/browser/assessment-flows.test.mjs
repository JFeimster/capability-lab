import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import test from 'node:test';
import {chromium} from 'playwright';
import {startPreview} from '../../scripts/local-preview.mjs';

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
  const intelligence = page.locator('.input-panel section').filter({
    has: page.getByRole('heading', {name: 'Capability intelligence', level: 2})
  });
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
  for (const rating of ['impact', 'evidence', 'repeatability', 'feasibility', 'differentiation', 'ownership']) {
    await selectWithLabel(intelligence, new RegExp(`^${rating} \\(`)).first().selectOption('4');
  }
  await add.press('Enter');

  page.once('dialog', dialog => dialog.accept());
  await template.selectOption('proprietary-resource-navigator');
  assert.equal(await discoverName.inputValue(), 'Proprietary resource navigator');
  await discoverName.fill('Synthetic restricted navigator');
  await add.click();

  const candidates = intelligence.getByRole('heading', {level: 4});
  assert.deepEqual(await candidates.allTextContents(), ['Synthetic onboarding pilot', 'Synthetic restricted navigator']);
  await intelligence.getByText('prioritize-pilot — 100/100; prerequisites met.').waitFor();
  await intelligence.getByText('resolve-prerequisites — 100/100; prerequisites unresolved.').waitFor();

  page.once('dialog', dialog => dialog.accept());
  await intelligence.locator('.notice').filter({hasText: 'Synthetic onboarding pilot'})
    .getByRole('button', {name: 'Select for business case'}).click();
  assert.equal(await discoverName.inputValue(), 'Synthetic onboarding pilot');

  await page.locator('#distribution-audience').selectOption('public');
  for (const rating of ['adoption', 'repeatability', 'external Demand', 'differentiation', 'support Readiness', 'maintenance Economics']) {
    await selectWithLabel(intelligence, new RegExp(`^${rating} \\(`)).last().selectOption('4');
  }
  await page.getByRole('button', {name: 'Assess productization'}).click();
  await intelligence.getByText(/remain-restricted — 100\/100; distribution gates unresolved/).waitFor();
  for (const field of ['validated', 'demand', 'access', 'separation', 'support', 'policy']) {
    await page.locator(`#distribution-${field}`).selectOption('yes');
  }
  await page.locator('#distribution-proprietary').selectOption('no');
  await page.locator('#distribution-consequential').selectOption('no');
  await intelligence.getByText(/external-candidate — 100\/100; distribution gates met/).waitFor();
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth));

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

  const {report: exportedAgain} = await downloadReport(restored);
  assert.deepEqual(exportedAgain.inputs, report.inputs);
  assert.deepEqual(exportedAgain.phase02, report.phase02);
  assert.deepEqual(exportedAgain.result, report.result);
});
