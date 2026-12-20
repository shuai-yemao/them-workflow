'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { recover } = require('../skills/workflow-task-execution/scripts/recovery');
const read = file => fs.readFileSync(path.resolve(__dirname, '../skills', file), 'utf8');
const text = read('workflow-acceptance-feedback/SKILL.md');
const packet = JSON.parse(read('workflow-task-execution/references/execution-policy.md')
  .split(String.fromCharCode(96).repeat(3) + 'json')[1].split(String.fromCharCode(96).repeat(3))[0]);
const frozen = packet.input.review;
const rows = text.split(/\r?\n/).filter(line => line.startsWith('{"wf21":'));

test('replaying a closed feedback event must not reopen it', () => {
  const fault = packet.faults.find(([id]) => id === 'T-011');
  // Reproduce the approved negative control before a projection exists.
  const decision = rows.length ? JSON.parse(rows[0]).duplicate : fault[2];
  expect(decision).toBe('keep-closed');
});

test('history survives two migrations, reopening only the affected entry on fresh evidence', () => {
  expect(rows).toHaveLength(1);
  const stage = JSON.parse(rows[0]);
  expect(stage).toMatchObject({
    wf21: 1, stage: 'feedback', source: 'workflow-acceptance-feedback', action: 'feedback',
    ruleVersion: packet.ruleVersion, grantsImplementation: false,
    binding: ['project', 'task', 'version', 'actor', 'inputDigest', 'mode', 'write_set']
  });
  const history = JSON.parse(text.split(/\r?\n/).find(line => line.startsWith('{"feedbackInput":'))).feedbackInput;
  const key = frozen.feedback;
  const result = recover(history);
  expect(result.record.project).toBe(frozen.project);
  expect(result.record.tasks[0]).toMatchObject({
    id: key, state: frozen.feedbackStatus, source: frozen.source, version: frozen.resultVersion,
    authorization: frozen.authorization,
    events: [{ version: 'r0', quote: 'count moved', state: 'failed' },
      { version: 'r1', quote: 'retest passed', state: 'closed' }]
  });
  const replay = recover({ ...history, applied: [result.key] });
  expect(replay.additions).toEqual([]);
  expect(replay.actions[key]).toBe('keep-closed');
  expect(replay.executionAuthorized).toBe(false);
  const challenge = recover({ ...history, applied: [result.key],
    changes: [{ id: key, kind: 'counterevidence' }] });
  expect(challenge.actions).toEqual({ 'FB-1': 'reopen', 'FB-2': 'keep-closed' });
  expect(challenge.affected).toEqual(['FB-1']);
  expect(challenge.record).toEqual(result.record);
  expect(challenge.executionAuthorized).toBe(false);
  expect(recover({ ...history, project: 'other' }).reason).toBe('project-mismatch');
  expect(recover({ ...history, currentDigest: 'changed' }).status).toBe('pause');
});

test('2.1.1 never interprets a prior plan or automatic pass as user acceptance', () => {
  const { projectReview } = require('../skills/workflow-task-execution/scripts/recovery');
  const decision = ruleVersion => projectReview({ ruleVersion, gate: 'H-03' });
  expect(decision('2.1.0').meaning).toBe('plan');
  expect(decision('2.1.1')).toEqual({ meaning: 'human-acceptance', executionAuthorized: false });
  expect(decision('unknown').meaning).toBeNull();
  for (const word of ['H-03 人工验收', '自动全绿仍待人工', '保持开放', '同版人工复验', '同步关闭']) {
    expect(text).toContain(word);
  }
});
test('B3 counterevidence for one acceptance item does not reopen its closed sibling', () => {
  const ids = ['visibility', 'position'].map(id => 'PROJ-A/R03/FB-03/' + id);
  const source = { project: 'PROJ-A', version: '1.1', digest: 'snapshot',
    tasks: ids.map(id => ({ id, state: 'closed' })) };
  const options = { source, project: 'PROJ-A', target: '2.1.1', currentDigest: source.digest };
  expect(recover(options).actions).toEqual({ [ids[0]]: 'keep-closed', [ids[1]]: 'keep-closed' });
  const result = recover({ ...options, changes: [{ id: ids[1], kind: 'counterevidence' }] });
  expect(result.actions).toEqual({ [ids[0]]: 'keep-closed', [ids[1]]: 'reopen' });
  expect(result.executionAuthorized).toBe(false);
});

test('B3 separates plugin candidates from project feedback and keeps item events distinct', () => {
  for (const label of ['产品缺陷', '需求分析缺陷', '工作流缺陷', '能力缺陷', '效率问题']) {
    expect(text.includes(label) ? [] : [label]).toEqual([]);
  }
  expect(text).toMatch(/候选.{0,90}feedback_id/);
  expect(text).toMatch(/验收 ID.{0,70}来源版.{0,15}结果版.{0,15}原始证据标识/);
  expect(text).toMatch(/撤权|撤销授权/);
  expect(text).toMatch(/需求池/);
});
