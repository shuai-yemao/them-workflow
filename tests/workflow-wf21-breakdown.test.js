'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { qualify } = require('../skills/workflow-task-execution/scripts/qualification');
const { assessLifecycle } = require('../skills/workflow-task-execution/scripts/lifecycle');
const { recover } = require('../skills/workflow-task-execution/scripts/recovery');

function projection(name, key) {
  const doc = fs.readFileSync(path.resolve(__dirname, '../skills', name), 'utf8');
  return [...doc.matchAll(/\x60{3}json\r?\n([\s\S]*?)\r?\n\x60{3}/g)]
    .map(match => JSON.parse(match[1])).find(item => item[key]) || {};
}

const baseline = projection('workflow-task-execution/references/execution-policy.md', 'cases');
const entry = projection('workflow-task-breakdown/SKILL.md', 'wf21');
const template = projection('workflow-task-breakdown/references/task-template.md', 'wf21');
const { project, plan, task } = baseline.input;

test('the self-created build entry is an output, never its own dependency', () => {
  const fault = baseline.faults.find(([id]) => id === 'T-008');
  expect(template.example?.decision ?? fault[2]).toBe('create');
  const item = template.example;
  expect(item.id).toBe(plan.task);
  expect(item.dependsOn).toEqual([]);
  expect(item.read_set).toEqual(task.read_set);
  expect(item.write_set).toEqual([project.entry.path]);
  expect(item.outputs).toEqual(item.write_set);
  expect(item.read_set).not.toContain(project.entry.path);
  const snapshot = { project, task: item, state: 'unborn', actor: 'worker-B',
    canInspect: true, canWrite: true, toolReady: true, phase: 'create' };
  expect(assessLifecycle(snapshot)).toMatchObject({ status: item.decision, create: item.outputs });
  expect(assessLifecycle({ ...snapshot, canWrite: false }).create).toEqual([]);
  expect(assessLifecycle({ ...snapshot, task: { ...item, write_set: [] } }).status).toBe('pause');
});

test('split cannot turn a plan candidate or an unavailable resource into a worker', () => {
  expect(entry).toMatchObject({
    stage: 'breakdown', action: 'split', source: 'workflow-task-breakdown',
    ruleVersion: '2.1.0', grantsImplementation: false,
    binding: ['project', 'task', 'version', 'actor', 'inputDigest', 'mode', 'write_set']
  });
  expect(template).toHaveProperty('binding');
  const s = template.binding;
  expect(s.actor).not.toBe(plan.candidate);
  expect(s.inputDigest).toBe(baseline.inputDigest);
  expect(s.stage).toBe(entry.stage);
  expect(s.operation).toBe(entry.action);
  expect(s.write_set).toEqual(template.example.write_set);
  expect(qualify(s)).toMatchObject({ qualified: true, mode: 'general', actionAuthorized: false });
  for (const change of [{ actor: plan.candidate }, { lock: null }, { mode: undefined },
    { host: { ...s.host, resources: {} } }, { write_set: ['unplanned'] }]) {
    expect(qualify({ ...s, ...change }).qualified).toBe(false);
  }
});

test('legacy records keep original order, ownership and stop conditions', () => {
  expect(template).toHaveProperty('legacy');
  const { source, schedule } = template.legacy;
  const result = recover({ source, project: project.key, currentDigest: source.digest, target: '2.1.0' });
  expect(schedule).toBe('serial');
  expect(result.record.tasks.map(row => row.id)).toEqual(['old-2', 'old-1']);
  expect(result.actions).toEqual({ 'old-2': 'await-stop', 'old-1': 'inherit' });
  expect(result.executionAuthorized).toBe(false);
  expect(result.record.tasks[0].lock).toBe('in-use');
});

test('hidden dependencies, path overlap and real exclusive resources are separate', () => {
  expect(template.conflicts).toEqual({
    hiddenRead: 'add-edge-and-recheck', ownOutput: 'remove-self-input', missingResource: 'blocked',
    parentMissing: 'short-lock-recheck', pathOnly: 'detached-or-serial', sharedDevice: 'serial',
    noGroup: 'serial', prerequisiteNotVisible: 'wait', disjoint: 'parallel-candidate'
  });
});

test('2.1.1 bundles do not override the per-card grant or a missing dependency', () => {
  for (const name of ['SKILL.md', 'references/task-template.md']) {
    const text = fs.readFileSync(path.join(__dirname, '../skills/workflow-task-breakdown', name), 'utf8');
    expect(text).toContain('合派只共享上下文');
    expect(text).toContain('逐卡验权');
    expect(text).toContain('核心路径优先');
    expect(text).toContain('最小包');
  }
  const s = template.binding;
  const grant = { ...s, active: true, source: 'test approval', scope: s.write_set };
  expect(qualify({ ...s, grant }).actionAuthorized).toBe(true);
  expect(qualify({ ...s, grant, task: 'unapproved-neighbour' }).actionAuthorized).toBe(false);
  const source = { ...template.legacy.source, tasks: [{ id: 'child', dependsOn: ['unavailable'] }] };
  expect(recover({ source, project: source.project, currentDigest: source.digest, target: '2.1.1' }))
    .toMatchObject({ status: 'pause', executionAuthorized: false });
});
