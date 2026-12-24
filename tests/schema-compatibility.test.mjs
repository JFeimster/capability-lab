import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import Ajv2020 from 'ajv/dist/2020.js';
import addFormats from 'ajv-formats';
import {makeReport} from '../site/assets/js/engine.mjs';
import {importPortable, phaseReport} from '../site/assets/js/phase02.mjs';

const readJson = path => JSON.parse(readFileSync(new URL(path, import.meta.url), 'utf8'));
const model = readJson('../site/data/assessment-model.json');
const opportunity = readJson('../site/data/opportunity-model.v1.json');
const productization = readJson('../site/data/productization-model.v1.json');
const templates = readJson('../site/data/industry-templates.v2.json');
const fixture = name => readJson(`./fixtures/reports/synthetic-${name}.json`);
const ajv = new Ajv2020({allErrors: true});
addFormats(ajv);
const validateSchema = ajv.compile(readJson('../docs/business-case.v2.schema.json'));
const validateBriefSchema = ajv.compile(readJson('../docs/implementation-brief.v1.schema.json'));
const importReport = report => importPortable(model, opportunity, productization, templates, report);

function assertMatchesSchema(report) {
  assert.ok(validateSchema(report), ajv.errorsText(validateSchema.errors));
}

for (const name of ['v1-value', 'v1-business-case', 'v2-business-case']) {
  test(`${name}: saved and freshly exported reports match the schema and import contract`, () => {
    const saved = fixture(name);
    assertMatchesSchema(saved);
    const imported = importReport(saved);
    assert.deepEqual(imported, {inputs: saved.inputs, phase: saved.phase02 ?? null});

    const fresh = imported.phase
      ? phaseReport(model, opportunity, productization, templates, imported.inputs, imported.phase)
      : makeReport(model, saved.section, imported.inputs);
    assert.equal(fresh.schemaVersion, saved.schemaVersion);
    assertMatchesSchema(fresh);
    assert.deepEqual(importReport(fresh), imported);
  });
}

test('v1 whole-number bounds and v2 rating bounds match the importer', () => {
  const v1 = fixture('v1-value');
  v1.inputs.value.people = 100_000;
  assertMatchesSchema(v1);
  assert.equal(importReport(v1).inputs.value.people, 100_000);
  for (const people of [0, 1.5, 100_001]) {
    v1.inputs.value.people = people;
    assert.equal(validateSchema(v1), false, `v1 people=${people}`);
    assert.throws(() => importReport(v1), /whole number/);
  }

  const v2 = fixture('v2-business-case');
  const ratings = v2.phase02.opportunities[0].ratings;
  for (const rating of [0, 4]) {
    ratings.impact = rating;
    assertMatchesSchema(v2);
    assert.equal(importReport(v2).phase.opportunities[0].ratings.impact, rating);
  }
  for (const rating of [-1, 2.5, 5, '4']) {
    ratings.impact = rating;
    assert.equal(validateSchema(v2), false, `v2 impact=${JSON.stringify(rating)}`);
    assert.throws(() => importReport(v2), /whole-number factors/);
  }
});

test('the schema and importer enforce the 50-opportunity cap', () => {
  const report = fixture('v2-business-case');
  const first = report.phase02.opportunities[0];
  for (let index = 1; index < 50; index++) {
    report.phase02.opportunities.push({...first, id: `synthetic-${index}`});
  }
  assertMatchesSchema(report);
  assert.equal(importReport(report).phase.opportunities.length, 50);

  report.phase02.opportunities.push({...first, id: 'synthetic-50'});
  assert.equal(validateSchema(report), false);
  assert.throws(() => importReport(report), /Invalid Phase 02 data/);
});

test('the schema and importer reject unsupported versions, malformed metadata and unknown template IDs', () => {
  const wrongVersion = fixture('v2-business-case');
  wrongVersion.schemaVersion = '3.0.0';
  assert.equal(validateSchema(wrongVersion), false);
  assert.throws(() => importReport(wrongVersion), /Unsupported report version/);

  const invalidDate = fixture('v2-business-case');
  invalidDate.generatedAt = 'yesterday';
  assert.equal(validateSchema(invalidDate), false);
  assert.throws(() => importReport(invalidDate), /Invalid report envelope/);

  const wrongTemplate = fixture('v2-business-case');
  wrongTemplate.phase02.opportunities[0].templateId = 'synthetic-unknown-template';
  assert.equal(validateSchema(wrongTemplate), false);
  assert.throws(() => importReport(wrongTemplate), /Invalid or duplicate opportunity ID or template/);
});

test('v2 runtime checks enforce references and identity beyond the published schema', () => {
  const missing = fixture('v2-business-case');
  missing.phase02.selectedOpportunityId = 'synthetic-missing';
  assertMatchesSchema(missing);
  assert.throws(() => importReport(missing), /Selected opportunity does not exist/);

  const duplicate = fixture('v2-business-case');
  const first = duplicate.phase02.opportunities[0];
  duplicate.phase02.opportunities.push({...first, ratings: {...first.ratings, impact: 1}});
  assertMatchesSchema(duplicate);
  assert.throws(() => importReport(duplicate), /duplicate opportunity ID/);

  const mismatched = fixture('v2-business-case');
  mismatched.inputs.discover.name = 'Different synthetic capability';
  assertMatchesSchema(mismatched);
  assert.throws(() => importReport(mismatched), /differs from the business case discovery/);
});

test('guided optional omissions remain absent in v1 and null in v2 without synthesized scores',()=>{
 const inputs=fixture('v1-business-case').inputs;
 const skipped=makeReport(model,'business-case',inputs);assertMatchesSchema(skipped);
 assert.equal(skipped.phase02,undefined);assert.equal(skipped.result.phase02,undefined);
 const phase={...fixture('v2-business-case').phase02,selectedOpportunityId:null,productization:null};
 const comparison=phaseReport(model,opportunity,productization,templates,inputs,phase);
 assertMatchesSchema(comparison);assert.equal(comparison.result.phase02.productization,null);
 assert.equal(importReport(comparison).phase.productization,null);
});

test('publisher implementation brief matches the portable manual handoff schema',()=>{
 const brief={schemaVersion:'1.0.0',kind:'capability-implementation-brief',source:'capability-lab',generatedAt:new Date().toISOString(),capability:{name:'Synthetic capability',objective:'efficiency',problem:'A recurring synthetic task needs review.',successMetric:'Measure cycle time over one month.'},distribution:{audience:'internal',recommendedStage:1,blockers:[]},economics:{assumptions:{people:1,minutes:0,days:1,realization:0,rate:0,monthly:0,setup:0,evidence:'0',differentiation:'0',feasibility:'0',maintenance:'0',demandValue:'0'},annualRecoveredHours:0,annualNetCapacityValue:0,firstYearNetCapacityValue:0},controls:{risk:'low',humanReviewRequired:true,syntheticDataOnly:true},handoff:{targetId:'workflow',mode:'manual'},limitations:['Manual transfer only.']};
 assert.ok(validateBriefSchema(brief),ajv.errorsText(validateBriefSchema.errors));
 brief.capability.problem='';assert.equal(validateBriefSchema(brief),false);
});
