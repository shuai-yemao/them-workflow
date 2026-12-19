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
