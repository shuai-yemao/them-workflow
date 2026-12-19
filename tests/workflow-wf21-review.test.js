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
