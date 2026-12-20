'use strict';

const { recover } = require('../skills/workflow-task-execution/scripts/recovery');

const source = {
  project: 'lab', version: '1.1', digest: 's1',
  approvals: ['H-02', 'H-03'], limits: ['docs'], future: { private: 'keep' },
  tasks: [
    { id: 'A', state: 'pass', evidenceValid: true },
    { id: 'B', dependsOn: ['A'], state: 'pass' },
    { id: 'C', dependsOn: ['B'], state: 'in_progress', lock: 'old' },
    { id: 'D', state: 'closed' }
  ]
};
const options = { source, project: 'lab', target: '2.1', currentDigest: 's1' };

test('same project, snapshot, target and transformation cannot duplicate migration records', () => {
  const first = recover(options);
  const second = recover({ ...options, applied: [first.key] });
  expect(second.additions).toEqual([]);
  expect(first.additions).toEqual([first.key]);
  expect(second.record).toEqual(first.record);
  expect(second.status).toBe('inherit');
});

test('preserves opaque data and restrictions without sharing writable objects', () => {
  const original = JSON.stringify(source);
  const result = recover({ ...options, capabilityVerified: true, executionAuthorized: true });
  expect(result.record).toEqual(source);
  expect(result).toMatchObject({ status: 'preview', capability: 'verified', executionAuthorized: false });
  expect(result.actions).toMatchObject({ A: 'skip', B: 'reverify', C: 'await-stop', D: 'keep-closed' });
  result.record.future.private = 'changed';
  expect(JSON.stringify(source)).toBe(original);
});

test.each([
  ['route', 'H-03'], ['criteria', 'H-02'], ['scope', 'H-02'], ['requirement', 'H-02'],
  ['mapping', 'supplement'], ['verification', 'supplement'], ['fields', 'supplement'],
  ['unknown', 'pause']
])('%s invalidates only the affected subtree', (kind, status) => {
  const result = recover({ ...options, changes: [{ id: 'B', kind }] });
  expect(result.status).toBe(status);
  expect(result.affected).toEqual(['B', 'C']);
  expect(result.actions.A).toBe('skip');
  expect(result.actions.C).toBe('await-stop');
  expect(result.actions.D).toBe('keep-closed');
  expect(result.record.tasks[2].lock).toBe('old');
});

test('criteria override route and cannot be masked by a previous key', () => {
  const changes = [{ id: 'A', kind: 'route' }, { id: 'B', kind: 'criteria' }];
  const result = recover({ ...options, changes, applied: [recover(options).key] });
  expect(result.review).toBe('H-02');
  expect(result.actions).toMatchObject({ A: 'H-03', B: 'H-02' });
  expect(result.additions).toEqual([]);
});

test('reopens only with counterevidence, rechecks evidence and keeps unresolved owners', () => {
  const changes = [{ id: 'D', kind: 'counterevidence' }, { id: 'A', kind: 'mapping' }];
  const result = recover({ ...options, changes });
  expect(result.actions).toMatchObject({ A: 'rebind', B: 'reverify', C: 'await-stop', D: 'reopen' });
  expect(result.capability).toBe('unverified');
});

test.each([
  [{ project: 'other' }, 'project-mismatch'], [{ source: null }, 'source-missing'],
  [{ currentDigest: 's2' }, 'source-changed'], [{ currentDigest: null }, 'source-changed'],
  [{ failure: 'switch' }, 'switch'], [{ failure: 'write' }, 'write'],
  [{ failure: 'interrupted' }, 'interrupted'],
  [{ changes: [{ id: 'lost', kind: 'route' }] }, 'invalid-impact']
])('unsafe input %j pauses without publishing', (patch, reason) => {
  const result = recover({ ...options, checkpoint: 'last-good', ...patch });
  expect(result).toMatchObject({ status: 'pause', reason, additions: [], executionAuthorized: false });
  if (patch.failure) expect(result.checkpoint).toBe('last-good');
});

test('damaged index requires source, rebuild reuses its records and never resurrects grants', () => {
  expect(recover({ ...options, indexDamaged: true })).toMatchObject({
    status: 'rebuild', additions: [], executionAuthorized: false, record: source
  });
  expect(recover({ ...options, indexDamaged: true, source: null }).status).toBe('pause');
});

test('new target or transform gets an independent key and resumable checkpoint', () => {
  const first = recover(options);
  const resumed = recover({ ...options, checkpoint: 'last-good', transform: 'repair' });
  expect(resumed.key).not.toBe(first.key);
  expect(resumed.checkpoint).toBe('last-good');
  expect(recover({ ...options, target: '2.2' }).key).not.toBe(first.key);
});

test.each(['D', 'A'])('direct counterevidence survives simultaneous rebind of %s', id => {
  const chain = { ...source, tasks: source.tasks.map(t => t.id === 'D' ? { ...t, dependsOn: ['A'] } : t) };
  const changes = [{ id: 'D', kind: 'counterevidence' }, { id, kind: 'mapping' }];
  for (const order of [changes, [...changes].reverse()]) {
    const result = recover({ ...options, source: chain, changes: order });
    expect(result.status).toBe('reopen');
    expect(result.actions.D).toBe('reopen');
    expect(result.requiredActions.D).toContain(id === 'D' ? 'rebind' : 'reverify');
  }
});

test('fields never suppress missing evidence and review never overrides a live lock', () => {
  const changes = [{ id: 'B', kind: 'fields' }];
  const result = recover({ ...options, changes });
  expect(result.actions.B).toBe('reverify');
  expect(result.requiredActions.B).toEqual(['reverify', 'fill-fields']);
  const blocked = recover({ ...options, changes: [...changes,
    { id: 'C', kind: 'route' }, { id: 'B', kind: 'criteria' }] });
  expect(blocked.actions.C).toBe('await-stop');
  expect(blocked.review).toBe('H-02');
  expect(blocked.requiredActions.C).toEqual(['await-stop', 'H-02', 'H-03', 'reverify']);
});

const { reconcileEvidence, projectReview } = require('../skills/workflow-task-execution/scripts/recovery');

test('cyclic graph and repeated edges cannot be inherited', () => {
  for (const tasks of [
    [{ id: 'A', dependsOn: ['B'] }, { id: 'B', dependsOn: ['A'] }],
    [{ id: 'A' }, { id: 'B', dependsOn: ['A', 'A'] }]
  ]) expect(recover({ ...options, source: { ...source, tasks } }).status).toBe('pause');
  expect(recover({ ...options, source: { ...source, tasks: [{ id: 'A', state: 'paused' }] } })
    .actions.A).toBe('pause');
});

test('approval meaning derives from the rule version and never grants implementation', () => {
  for (const [ruleVersion, gate, meaning] of [
    ['2.1.0', 'H-02', 'spec'], ['2.0.0', 'H-03', 'plan'],
    ['2.1.1', 'H-01', 'requirements'], ['2.1.1', 'H-02', 'plan'],
    ['2.1.1', 'H-03', 'human-acceptance'], ['unknown', 'H-03', null]
  ]) expect(projectReview({ ruleVersion, gate })).toEqual({ meaning, executionAuthorized: false });
});

test('evidence must match the full locked expectation set, not just row counts', () => {
  const expected = Array.from({ length: 486 }, (_, n) =>
    ({ requirement: 'R-05', id: 'AC-14', variant: String(n), version: 'v1', inputDigest: 'abc' }));
  const actual = expected.map(row => ({ ...row, status: 'pass' }));
  expect(reconcileEvidence(expected, actual).ok).toBe(true);
  expect(reconcileEvidence(expected, actual.slice(243)).missing).toHaveLength(243);
  expect(reconcileEvidence(expected, [...actual.slice(1), actual[1]]).duplicate).toHaveLength(1);
  for (const [patch, category] of [
    [{ version: 'v2' }, 'stale'], [{ inputDigest: 'different' }, 'stale'],
    [{ id: 'AC-X' }, 'unknown'], [{ status: 'fail' }, 'failed'], [{ status: 'skip' }, 'skipped'],
    [{ variant: '' }, 'invalid']
  ]) {
    const result = reconcileEvidence(expected, [{ ...actual[0], ...patch }, ...actual.slice(1)]);
    expect(result.ok).toBe(false);
    expect(result[category]).toHaveLength(1);
  }
  expect(reconcileEvidence([], []).ok).toBe(false);
  expect(reconcileEvidence([...expected, expected[0]], actual).ok).toBe(false);
});

test('sparse expected and observed evidence cannot disappear during reconciliation', () => {
  const row = { requirement: 'R-05', id: 'AC-14', variant: 'missing', version: 'v1',
    inputDigest: 'abc', status: 'pass' };
  expect(reconcileEvidence(Array(1), [])).toMatchObject({
    ok: false, invalid: [{ side: 'expected', index: 0 }]
  });
  expect(reconcileEvidence([row], [row, ,])).toMatchObject({
    ok: false, invalid: [{ side: 'actual', index: 1 }]
  });
  expect(reconcileEvidence([row], []).ok).toBe(false);
  expect(reconcileEvidence([row], [row, row]).ok).toBe(false);
});
test('B3 complete binding rejects a shortened source and unchanged recovery stays read-only', () => {
  const fs = require('node:fs');
  const path = require('node:path');
  const { createHash } = require('node:crypto');
  const { recoverLocal } = require('../skills/workflow-task-execution/scripts/recovery');
  const hash = data => createHash('sha256').update(data).digest('hex');
  const root = fs.realpathSync(fs.mkdtempSync(path.join(require('node:os').tmpdir(), 'b3-read-')));
  try {
    const docs = path.join(root, '.ai', 'spec-workflow-docs');
    fs.mkdirSync(docs, { recursive: true });
    const files = {};
    for (const name of ['active.md', 'archive.md']) {
      fs.writeFileSync(path.join(docs, name), name);
      files[name] = hash(name);
    }
    const snapshot = { ...source, files };
    const binding = { root, id: 'A', recordHash: hash(JSON.stringify(snapshot)) };
    const read = extra => recoverLocal({ ...options, source: snapshot, ...extra }, root, binding);
    const first = read();
    expect(read({ applied: [first.key] })).toMatchObject({ status: 'inherit', additions: [], executionAuthorized: false });
    expect(read({ indexDamaged: true })).toMatchObject({ status: 'rebuild', record: snapshot });
    const truncated = { ...snapshot, files: { 'active.md': files['active.md'] } };
    expect(read({ source: truncated })).toMatchObject({ status: 'pause', reason: 'project-mismatch' });
    fs.appendFileSync(path.join(docs, 'archive.md'), 'changed');
    expect(read().reason).toBe('source-changed');
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test('B3 execution distinguishes measured reads, scans and zero-write re-entry', () => {
  const rules = require('node:fs').readFileSync(require('node:path').join(__dirname,
    '../skills/workflow-task-execution/SKILL.md'), 'utf8');
  expect(rules).toMatch(/UTF-8.{0,40}字节/);
  expect(rules).toMatch(/跨\s*Agent.{0,60}(交集|重叠|重复)|(交集|重叠|重复).{0,60}跨\s*Agent/);
  expect(rules).toMatch(/(哈希|摘要).{0,24}扫描/);
  expect(rules).toMatch(/零业务写入|零业务文档写入|业务文档.{0,8}零写入/);
  expect(rules).toMatch(/区间并集|区间.{0,8}取并集/);
});

test('V35 stage observations include tool boundaries and preserve unknown measurements', () => {
  const rules = require('node:fs').readFileSync(require('node:path').join(__dirname,
    '../skills/workflow-task-execution/SKILL.md'), 'utf8');
  expect(rules).toMatch(/(分阶段|按阶段|逐阶段|各阶段|每阶段).*(观测|记录|计量|统计|测量|耗时|计时)/);
  expect(rules).toMatch(/工具.{0,20}(边界|起止|开始.*结束|请求.*返回|调用.*返回)/);
  expect(rules).toMatch(/(不可见|不可观测|无法观测|无法测|不可得|未观测).*(未知|unknown)/i);
});
