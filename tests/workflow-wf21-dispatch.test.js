'use strict';

const path = require('node:path');
const fs = require('node:fs');
const { qualify } = require('../skills/workflow-task-execution/scripts/qualification');
const { assessLifecycle } = require('../skills/workflow-task-execution/scripts/lifecycle');
const { recover } = require('../skills/workflow-task-execution/scripts/recovery');

const dir = path.resolve(__dirname, '../skills/workflow-task-execution');
const source = fs.readFileSync(path.join(dir, 'SKILL.md'), 'utf8');
const packet = JSON.parse(fs.readFileSync(path.join(dir, 'references/execution-policy.md'), 'utf8')
  .split('\x60\x60\x60json')[1].split('\x60\x60\x60')[0]);
const { task, project, binding, dispatch } = packet.input;
const line = source.split(/\r?\n/).find(row => row.startsWith('{"wf21":1,'));
// Controlled stale-report fault for the pre-contract version.
const policy = line ? JSON.parse(line) : {
  reportKey: ['task', 'actor'], stage: 'execution', ruleVersion: '2.1.0', decisions: {}
};

test('a late result cannot overwrite a new claim on the same task', () => {
  const current = { ...dispatch, task: task.id, inputDigest: packet.inputDigest };
  const stale = { ...current, token: 'old' };
  expect(policy.reportKey.every(key => stale[key] === current[key])).toBe(false);
  expect(policy.reportKey).toEqual(['project', 'task', 'version', 'actor', 'inputDigest',
    'recordVersion', 'lock', 'token']);
  expect(policy.decisions['old-token']).toBe('deny');
});

test('the claim protocol has one final check before the exclusive transition', () => {
  expect(policy).toMatchObject({
    stage: 'execution', source: 'workflow-task-execution', action: 'claim',
    ruleVersion: packet.ruleVersion, grantsImplementation: false,
    order: ['precheck', 'permission', 'final-check', 'claim', 'write'],
    handoff: ['stopping', 'stopped', 'preserve', 'release', 'recheck', 'new-token'],
    duplicate: 'ignore', scopeMismatch: 'isolate', drift: 'stop-preserve'
  });
  expect(policy.decisions).toEqual(Object.fromEntries(packet.cases.dispatch.map(
    ([event, status]) => [event, status])));
  expect(Object.entries(policy.decisions).filter(([, status]) => status === 'allow'))
    .toEqual([['final-check-atomic-claim', 'allow']]);
});

function snapshot() {
  return {
    ...binding, project: project.key, version: task.version, task: task.id,
    stage: policy.stage, ruleVersion: policy.ruleVersion, inputDigest: packet.inputDigest,
    orchestrator: 'scheduler', cap: Object.fromEntries(binding.cap.map(key => [key, true])),
    host: {
      actor: binding.actor, role: 'implementer', active: true, permitted: true, current: true,
      specialist: null, method: binding.method, standard: binding.standard, independent: true,
      verifier: binding.verifier, writable: task.write_set, lock: dispatch.lock, safety: 'verified',
      required: ['test'], resources: { test: { state: 'available', evidence: binding.toolEvidence } }
    },
    grant: { ...dispatch, task: task.id, operation: dispatch.action, active: true, inputDigest: packet.inputDigest, source: dispatch.grant }
  };
}

test('a qualified general writer requires separate current rights and a usable verifier', () => {
  const s = snapshot();
  expect(qualify(s)).toMatchObject({ mode: 'general', qualified: true, actionAuthorized: true });
  for (const grant of [undefined, { ...s.grant, active: false }, { ...s.grant, version: 'old' }]) {
    expect(qualify({ ...s, grant })).toMatchObject({ qualified: true, actionAuthorized: false });
  }
  for (const changed of [{ resources: {} }, { independent: false }, { current: false },
    { lock: 'other' }, { actor: 'candidate' }]) {
    expect(qualify({ ...s, host: { ...s.host, ...changed } }).qualified).toBe(false);
  }
});

test('precheck creates nothing, and a live lock survives recovery without inheriting a grant', () => {
  const result = assessLifecycle({ project, task, actor: binding.actor, phase: 'precheck',
    state: 'empty', canInspect: true });
  expect(result).toMatchObject({ status: 'precheck', create: [] });
  const sourceRecord = { project: project.key, version: task.version, digest: project.sourceDigest,
    tasks: [{ ...task, state: 'stopping', lock: dispatch.lock }] };
  const state = recover({ project: project.key, source: sourceRecord, target: policy.ruleVersion,
    currentDigest: project.sourceDigest });
  expect(state.actions[task.id]).toBe('await-stop');
  expect(state.executionAuthorized).toBe(false);
});

test('2.1.1 host protocol orders preflight, grant, exclusive transition and final check', () => {
  const section = source.split('## 2.1.1 宿主执行协议')[1]?.split('\n## ')[0] || '';
  let last = -1;
  for (const marker of ['recoverLocal', 'classifyAppend', 'assessLifecycle', 'prequalify',
    'grant', 'scopesOverlap', '原子替换', 'host.claim', 'qualify(snapshot)', '实际派发', '交还']) {
    const next = section.indexOf(marker, last + 1);
    expect(next).toBeGreaterThan(last);
    last = next;
  }
});

test('2.1.1 survives stale receipts but does not infer a claim from qualification', () => {
  const { prequalify, scopesOverlap } = require('../skills/workflow-task-execution/scripts/qualification');
  const { classifyAppend, reconcileEvidence } = require('../skills/workflow-task-execution/scripts/recovery');
  const s = { ...snapshot(), ruleVersion: '2.1.1', attempt: 1 };
  expect(classifyAppend({ identity: project.key, trusted: false }).status).toBe('pause');
  expect(assessLifecycle({ ruleVersion: s.ruleVersion, project, task, actor: s.actor,
    phase: 'precheck', state: 'empty', canInspect: true })).toMatchObject({ status: 'precheck', create: [] });
  expect(prequalify({ ...s, lock: null, host: { ...s.host, lock: null } }))
    .toMatchObject({ candidate: true, qualified: false, actionAuthorized: false });
  expect(qualify(s).qualified).toBe(false);
  expect(scopesOverlap(s.write_set, [s.write_set[0] + '/alias'])).toBe(true);
  s.host.claim = { ...s.grant, lock: s.lock, attempt: s.attempt };
  expect(qualify(s)).toMatchObject({ qualified: true, actionAuthorized: true });
  expect(qualify({ ...s, attempt: 2 }).qualified).toBe(false);
  expect(qualify({ ...s, grant: null }).actionAuthorized).toBe(false);
  const row = { requirement: 'R-04', id: 'AC-11', variant: 'late', version: s.version, inputDigest: s.inputDigest };
  expect(reconcileEvidence([row], [{ ...row, version: 'old', status: 'pass' }]).ok).toBe(false);
  expect(reconcileEvidence([row], [{ ...row, status: 'pass' }]).ok).toBe(true);
});
