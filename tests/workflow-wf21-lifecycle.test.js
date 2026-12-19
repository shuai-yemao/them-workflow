'use strict';

const { assessLifecycle } = require('../skills/workflow-task-execution/scripts/lifecycle');

const base = {
  project: {
    key: 'demo', root: '/lab/demo', type: 'C#', version: 'v1', sourceDigest: 's1',
    entry: { path: 'demo.csproj', owner: 'D1', actual: null, expected: 's2' },
    approvalRef: 'event-1', scope: ['demo.csproj']
  },
  task: { id: 'D1', project: 'demo', write_set: ['demo.csproj'] },
  actor: 'writer-A', state: 'empty', canInspect: true
};

test('empty directory does not require its own output, SDK or write grant to precheck', () => {
  expect(assessLifecycle(base)).toMatchObject({ status: 'precheck', create: [] });
});

const create = { ...base, phase: 'create', canWrite: true, toolReady: true };
const project = (entry, attrs = {}) => ({
  ...base.project, ...attrs, entry: { ...base.project.entry, ...entry }
});
const present = project({ actual: 's2' });
const verify = {
  ...create, phase: 'verify', project: present,
  checks: { build: true, test: true, signed: true }
};
const checkpoint = {
  project: 'demo', root: '/lab/demo', version: 'v1', sourceDigest: 's1',
  creator: 'writer-A', path: 'demo.csproj', expected: 's2', completed: ['create']
};

test('unborn and partial entries may be missing at startup, existing external input may not', () => {
  expect(assessLifecycle({ ...base, state: 'unborn' }).status).toBe('precheck');
  expect(assessLifecycle({ ...create, state: 'partial' }).status).toBe('create-missing');
  expect(assessLifecycle({ ...base, state: 'existing' }).status).toBe('pause');
  expect(assessLifecycle({ ...base, project: project({ owner: 'other' }) }).status).toBe('pause');
  expect(assessLifecycle({ ...base, canInspect: false }).status).toBe('pause');
});

test('only explicit missing, scoped paths can be created, once per observed absence', () => {
  expect(assessLifecycle(create)).toMatchObject({ status: 'create', create: ['demo.csproj'] });
  expect(assessLifecycle({ ...create, project: present }).create).toEqual([]);
  for (const invalid of [
    { canWrite: false }, { toolReady: undefined }, { actor: '' },
    { task: { ...base.task, write_set: [] } }, { task: { ...base.task, project: 'other' } },
    { project: project({ actual: undefined }) }, { project: project({}, { scope: [] }) },
    { project: project({ path: '../outside' }, { scope: ['../outside'] }),
      task: { ...base.task, write_set: ['../outside'] } }
  ]) {
    expect(assessLifecycle({ ...create, ...invalid })).toMatchObject({ status: 'pause', create: [] });
  }
});

test('restart compares current owner, input identity, path and actual bytes before resuming', () => {
  const replay = { ...create, state: 'partial', project: present, checkpoint };
  const before = JSON.stringify(replay);
  for (let i = 0; i < 2; i += 1) {
    expect(assessLifecycle(replay)).toMatchObject({ status: 'resume', create: [] });
  }
  expect(JSON.stringify(replay)).toBe(before);
  for (const key of ['project', 'root', 'sourceDigest', 'version', 'creator', 'path', 'expected']) {
    expect(assessLifecycle({ ...replay, checkpoint: { ...checkpoint, [key]: 'other' } }).status).toBe('pause');
  }
  expect(assessLifecycle({ ...replay, project: base.project }).status).toBe('pause');
  expect(assessLifecycle({ ...replay, project: project({ actual: 'user-edit' }) })).toMatchObject({
    status: 'pause', error: 'conflict', recovery: 'verify-owner', create: []
  });
});

test('verification binds the available tool, matching bytes, tests and sign-off', () => {
  expect(assessLifecycle(verify).status).toBe('accepted');
  expect(assessLifecycle({ ...verify, toolReady: false })).toMatchObject({
    status: 'pause', error: 'unavailable', recovery: 'restore-tool'
  });
  expect(assessLifecycle({ ...verify, project: base.project }).status).toBe('pause');
  for (const check of ['build', 'test', 'signed']) {
    expect(assessLifecycle({ ...verify, checks: { ...verify.checks, [check]: 'unknown' } }).status).toBe('pause');
  }
});

test.each([
  ['Python', ['run', 'test']], ['data', ['format', 'units', 'run', 'independentFormula', 'invalidData']],
  ['document', ['inputs', 'links', 'content']], ['MATLAB', ['license', 'run', 'numeric']],
  ['Simulink', ['license', 'compile', 'solver', 'sampling', 'signals']],
  ['mixed', ['layers', 'interfaces', 'integration']]
])('%s requires the actual domain evidence', (type, keys) => {
  const item = { ...verify, project: project({ actual: 's2' }, { type }) };
  const checks = Object.fromEntries([...keys, 'signed'].map(key => [key, true]));
  expect(assessLifecycle({ ...item, checks }).status).toBe('accepted');
  for (const key of keys) {
    expect(assessLifecycle({ ...item, checks: { ...checks, [key]: false } }).status).toBe('pause');
  }
});

test.each([undefined, false, 'unknown'])('data rejects unverified invalid input checks (%p)', value => {
  const checks = { format: true, units: true, run: true, independentFormula: true, signed: true };
  if (value !== undefined) checks.invalidData = value;
  const item = { ...verify, project: project({ actual: 's2' }, { type: 'data' }), checks };
  expect(assessLifecycle(item).status).toBe('pause');
});
