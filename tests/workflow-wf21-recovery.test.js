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
