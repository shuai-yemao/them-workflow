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

const { projectReview, reconcileEvidence } = require('../skills/workflow-task-execution/scripts/recovery');

test.each(['Standard', 'FAST'])('B2 %s checks the two readbacks against the frozen H-01 decision', mode => {
  const expected = ['summary', 'prompt'].map(id => ({
    requirement: 'R1', id, variant: mode, version: 'v2', inputDigest: 'd2'
  }));
  const entry = projection(template, '{"gateReadback":').gateReadback;
  const location = mode === 'FAST' ? 'FAST 同页版本区' : 'Standard Spec 需求章节下独立「专业提示词」小节';
  expect(entry.path[mode]).toBe(location);
  expect(gate).toContain(location);
  expect(template.split('{"gateReadback":')[0]).toContain(location);
  const rows = entry.items.map(id => ({ ...entry.example, variant: mode, id }));
  expect(reconcileEvidence(expected, rows).ok).toBe(true);
  for (const change of [{ version: 'v1' }, { inputDigest: 'd1' }, { requirement: 'R2' },
    { variant: 'other' }, { status: 'not-run' }]) {
    const mixed = rows.map(row => row.id === 'prompt' ? { ...row, ...change } : row);
    expect(reconcileEvidence(expected, mixed).ok).toBe(false);
  }
  expect(reconcileEvidence(expected, rows.slice(1)).ok).toBe(false);
  expect(gate).toContain('同版落盘与回读');
  expect(template).toContain('未授权时模板零写入');
});

test('FAST and Standard pin the same three semantic decisions without a fourth wait', () => {
  const policy = projection(gate, '{"gate211":').gate211;
  expect(policy).toEqual({
    ruleVersion: '2.1.1', modes: ['FAST', 'Standard'],
    decisions: { 'H-01': 'requirements', 'H-02': 'plan', 'H-03': 'human-acceptance' },
    beforeWork: ['H-01', 'H-02'], automatic: ['spec', 'task', 'verify', 'review'],
    grantsImplementation: false
  });
  for (const [key, meaning] of Object.entries(policy.decisions)) {
    expect(projectReview({ ruleVersion: policy.ruleVersion, gate: key }))
      .toEqual({ meaning, executionAuthorized: false });
  }
  expect(template.match(/^\| H-0\d \|/gm)).toEqual(['| H-01 |', '| H-02 |', '| H-03 |']);
  expect(template).toContain('H-03 不作为开工条件');
  for (const heading of ['工程现状表', '文件施工清单', '代码生成约束清单', '验收测试清单']) {
    expect(template).toContain(heading);
  }
});

test('projection uses the source version before routing by reason, never by number alone', () => {
  const input = projection(template, '{"gateRecovery":').gateRecovery.input;
  const sample = projection(template, '{"review211":').review211;
  expect(sample).toEqual({ ruleVersion: '2.1.1', legacy: '2.1.0',
    impact: { requirement: 'H-01', scope: 'H-01', criteria: 'H-01', route: 'H-02' } });
  for (const [kind, next] of Object.entries(sample.impact)) {
    const old = recover({ ...input, changes: [{ id: 'a', kind }] });
    expect(projectReview({ ruleVersion: sample.legacy, gate: old.review }).meaning)
      .toBe(kind === 'route' ? 'plan' : 'spec');
    expect(projectReview({ ruleVersion: sample.ruleVersion, gate: next }).meaning)
      .toBe(kind === 'route' ? 'plan' : 'requirements');
    expect(old.executionAuthorized).toBe(false);
  }
  expect(projectReview({ ruleVersion: 'unknown', gate: 'H-03' }).meaning).toBeNull();
  expect(gate).toContain('旧 H-03 绝不代表人工验收');
  expect(gate).toContain('缺实施权时零认领、零派发');
});
