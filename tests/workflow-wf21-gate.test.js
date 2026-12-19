'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { qualify } = require('../skills/workflow-task-execution/scripts/qualification');
const { recover } = require('../skills/workflow-task-execution/scripts/recovery');

const read = name => fs.readFileSync(path.resolve(__dirname, '../skills/workflow-review-gate', name), 'utf8');
const gate = read('SKILL.md');
const template = read('references/implementation-plan-review-package.md');
function projection(text, prefix) {
  const rows = text.split(/\r?\n/).filter(line => line.startsWith(prefix));
  expect(rows).toHaveLength(1);
  return JSON.parse(rows[0]);
}

test('plan approval by itself never dispatches implementation', () => {
  const legacy = gate.includes('H-03 方案批准后不设置例行用户审查；Task、执行、AI 审查、测试和最终检查由下游自动完成。');
  const dispatch = legacy || projection(gate, '{"wf21":').grantsImplementation;
  expect(dispatch).toBe(false);
});

test('gate binding is pinned to review and carries no implementation grant', () => {
  const event = projection(gate, '{"wf21":');
  expect(event).toMatchObject({
    wf21: 1, stage: 'gate', source: 'workflow-review-gate', action: 'review', ruleVersion: '2.1.0',
    binding: ['project', 'task', 'version', 'actor', 'inputDigest', 'mode', 'write_set'],
    grantsImplementation: false
  });
  const s = projection(template, '{"gateSample":').gateSample;
  expect(s.stage).toBe(event.stage);
  expect(s.ruleVersion).toBe(event.ruleVersion);
  const observed = qualify(s);
  expect(observed).toMatchObject({ mode: 'general', qualified: true, actionAuthorized: false });
  const grant = {
    project: 'A', task: 'a', version: 'v1', operation: 'implement', actor: 'worker',
    inputDigest: 's1', active: true, source: 'separate-user-event', scope: ['a.md']
  };
  expect(qualify({ ...s, grant }).actionAuthorized).toBe(true);
  for (const operation of ['plan', 'review', 'probe', 'install', 'load', 'switch', 'restore']) {
    expect(qualify({ ...s, grant: { ...grant, operation } }).actionAuthorized).toBe(false);
    expect(qualify({ ...s, operation, grant }).actionAuthorized).toBe(false);
  }
  for (const change of [{project: 'B'}, {actor: 'other'}, {version: 'v2'}, {active: false},
    {inputDigest: 's2'}, {scope: ['b.md']}]) {
    expect(qualify({ ...s, grant: { ...grant, ...change } }).actionAuthorized).toBe(false);
  }
});

test('template decisions agree with independent changes and transitive impact', () => {
  const item = projection(template, '{"gateRecovery":').gateRecovery;
  expect(item.impact).toEqual({
    mapping: 'rebind', verification: 'reverify', route: 'H-03', criteria: 'H-02', scope: 'H-02'
  });
  for (const [kind, expected] of Object.entries(item.impact)) {
    const decision = recover({ ...item.input, changes: [{id: 'a', kind}] });
    expect(decision.affected).toEqual(['a', 'b', 'c']);
    expect(decision.actions.a).toBe(expected);
    expect(decision.actions.d).toBe('skip');
    expect(decision.review).toBe(expected.startsWith('H-') ? expected : null);
    expect(decision.executionAuthorized).toBe(false);
  }
  expect(recover({ ...item.input, project: 'B' }).reason).toBe('project-mismatch');
});
