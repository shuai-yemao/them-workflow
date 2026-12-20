'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { qualify } = require('../skills/workflow-task-execution/scripts/qualification');
const { recover } = require('../skills/workflow-task-execution/scripts/recovery');

const read = file => fs.readFileSync(path.resolve(__dirname, '../skills', file), 'utf8');
const rules = read('workflow-final-review/SKILL.md');
const template = read('workflow-final-review/references/prompt-contract.md');
const packet = JSON.parse(read('workflow-task-execution/references/execution-policy.md')
  .split(String.fromCharCode(96).repeat(3) + 'json')[1].split(String.fromCharCode(96).repeat(3))[0]);
const line = (text, field) => text.split(/\r?\n/).find(item => item.startsWith('{"' + field + '":'));

// The red fixture is a controlled fault, not an observation of a real host.
test('rejects the frozen writer-as-verifier event', () => {
  const fault = packet.faults.find(([task]) => task === 'T-010');
  const data = line(template, 'reviewCases');
  const observed = data ? JSON.parse(data).reviewCases[fault[1]] : fault[2];
  expect(observed).toBe('blocked');
});

test('review projection rejects false signatures, wrong source, stale evidence and unsafe scope', () => {
  const stage = JSON.parse(line(rules, 'wf21'));
  expect(stage).toMatchObject({
    wf21: 1, stage: 'review', source: 'workflow-final-review', action: 'audit',
    ruleVersion: packet.ruleVersion, grantsImplementation: false,
    binding: ['project', 'task', 'version', 'actor', 'inputDigest', 'mode', 'write_set']
  });
  const { reviewCases, sample } = JSON.parse(line(template, 'reviewCases'));
  expect(reviewCases).toEqual({
    valid: 'accept', 'self-verification': 'blocked', 'self-review': 'blocked',
    'self-approval': 'blocked', 'forged-signature': 'blocked', 'fake-load': 'blocked',
    'static-as-host': 'blocked', stale: 'blocked', 'outside-scope': 'blocked'
  });
  expect(sample.stage).toBe(stage.stage);
  expect(sample.ruleVersion).toBe(stage.ruleVersion);
  expect(qualify(sample)).toMatchObject({ qualified: true, actionAuthorized: true });
  const self = { ...sample, verifier: sample.actor, host: { ...sample.host, verifier: sample.actor } };
  expect(qualify(self).gaps).toContain('verification');
  expect(qualify({ ...sample, verifier: 'forged' }).qualified).toBe(false);
  expect(qualify({ ...sample, host: { ...sample.host, current: false } }).qualified).toBe(false);
  expect(qualify({ ...sample, write_set: ['outside'] })).toMatchObject({
    qualified: false, actionAuthorized: false
  });
  expect(qualify({ ...sample, mode: undefined }).qualified).toBe(false);
  expect(qualify({ ...sample, grant: null }).actionAuthorized).toBe(false);
});

test('legacy result retains valid evidence only and never renews the original grant', () => {
  const { history } = JSON.parse(line(template, 'reviewCases'));
  const result = recover(history);
  expect(result.actions).toEqual({ valid: 'skip', expired: 'reverify', busy: 'await-stop' });
  expect(result.executionAuthorized).toBe(false);
  expect(recover({ ...history, currentDigest: 'drift' }).status).toBe('pause');
});

test('2.1.1 reconciles independent variant IDs before final Verify', () => {
  const { reconcileEvidence } = require('../skills/workflow-task-execution/scripts/recovery');
  const expected = Array.from({ length: 486 }, (_, index) => ({
    requirement: 'R-05', id: 'AC-14', variant: String(index), version: 'V1', inputDigest: 'snapshot'
  }));
  const actual = expected.map(row => ({ ...row, status: 'pass' }));
  expect(reconcileEvidence(expected, actual.slice(243)).missing).toHaveLength(243);
  const duplicate = reconcileEvidence(expected, [...actual.slice(1), actual[1]]);
  expect(duplicate.ok).toBe(false);
  expect(duplicate.duplicate).toHaveLength(1);
  for (const change of [{ status: 'fail' }, { status: 'not-run' }, { variant: 'extra' },
    { version: 'old' }, { inputDigest: 'other' }]) {
    expect(reconcileEvidence(expected, [{ ...actual[0], ...change }, ...actual.slice(1)]).ok).toBe(false);
  }
  expect(reconcileEvidence(expected, actual).ok).toBe(true);
  for (const word of ['reconcileEvidence(expected, actual)', 'L1', 'L2', 'L3', '同一根因', '三轮', '独立诊断']) {
    expect(rules).toContain(word);
  }
  expect(template).toContain('实际回执反推');
  expect(template).toContain('H-01');
});

describe('B2 reverse acceptance', () => {
  const { projectReview, reconcileEvidence } = require('../skills/workflow-task-execution/scripts/recovery');
  const plan = read('workflow-integration-plan/references/plan-template.md');
  const feedback = read('workflow-acceptance-feedback/SKILL.md');
  test('a green original check cannot certify omitted stability', () => {
    // Synthetic measurements, independent of the expected variants. No browser claim.
    const key = { requirement: 'R-06', id: 'V-27', version: '1', inputDigest: 'fixture' };
    const expected = ['visible', 'stable'].map(variant => ({ ...key, variant }));
    const visible = [{ ...key, variant: 'visible', status: 'pass' }];
    const observe = y => [...visible, { ...key, variant: 'stable',
      status: y.every(value => value === y[0]) ? 'pass' : 'fail' }];
    expect(reconcileEvidence(expected.slice(0, 1), visible).ok).toBe(true);
    expect(reconcileEvidence(expected, visible).missing).toHaveLength(1);
    expect(reconcileEvidence(expected, observe([197, 203, 197])).ok).toBe(false);
    expect(reconcileEvidence(expected, observe([197, 197, 197])).ok).toBe(true);
    expect(plan).toMatch(/反例.*必要保障.*验收 ID/);
    expect(template).toMatch(/判据完整性.*原测试.*新增失败.*独立复验/);
    expect(feedback).toMatch(/原 ID.*待复验.*同版人工复验通过/);
  });

  test.each([
    ['verification', 'reverify', '补证', '补证'],
    ['criteria', 'H-02', 'H-01', 'H-02'],
    ['route', 'H-03', 'H-02', 'H-03']
  ])('%s separates recovery labels from actual approval decisions', (kind, raw, current, legacy) => {
    const source = { project: 'fixture', version: '1', digest: 'base',
      tasks: ['feedback', 'consumer', 'transitive', 'independent'].map((id, i, ids) => ({
        id, state: 'pass', evidenceValid: true, dependsOn: i === 1 || i === 2 ? [ids[i - 1]] : []
      })) };
    const delta = recover({ source, project: source.project, currentDigest: source.digest,
      target: '2.1.1', changes: [{ id: 'feedback', kind }] });
    expect(delta.actions).toEqual({ feedback: raw, consumer: raw, transitive: raw, independent: 'skip' });
    expect(delta.executionAuthorized).toBe(false);
    const route = template.split(/\r?\n/).find(row => row.startsWith('| ' + kind + ' |'));
    expect(route?.split('|').slice(2, 4).map(value => value.trim())).toEqual([current, legacy]);
    if (kind === 'verification') return;
    for (const ruleVersion of ['2.1.1', '2.1.0', '2.0.0']) {
      const gate = ruleVersion === '2.1.1' ? current : legacy;
      const meaning = kind === 'route' ? 'plan' : ruleVersion === '2.1.1' ? 'requirements' : 'spec';
      expect(projectReview({ ruleVersion, gate })).toEqual({ meaning, executionAuthorized: false });
    }
  });
});
test('B3 final review records the complete approved read set separately from routine recovery', () => {
  expect(template).toMatch(/终审读集|全文读集/);
  expect(template).toMatch(/(应读|预期).{0,60}(实读|实际读取|实际读集)/);
  expect(template).toMatch(/(缺读|漏读|漏项).{0,35}(阻塞|不放行|不通过)/);
});
