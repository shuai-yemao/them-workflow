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
