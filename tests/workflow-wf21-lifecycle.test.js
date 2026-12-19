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

const ruleVersion = '2.1.1';
const template = { version: 'v1', encoding: 'utf8', eol: 'LF', text: '一\r\n二\r' };
const digest = text => require('node:crypto').createHash('sha256').update(text).digest('hex');

test('frozen in-memory template prechecks without creating, then binds exact bytes', () => {
  const expected = digest('一\n二\n');
  const entry = { template, expected: undefined };
  const request = { ...base, ruleVersion, project: project(entry) };
  expect(assessLifecycle(request)).toMatchObject({ status: 'precheck', expected, create: [] });
  expect(assessLifecycle({ ...create, ...request, phase: 'create' }).status).toBe('pause');
  const write = { ...create, ruleVersion, project: project({ template, expected }) };
  expect(assessLifecycle(write)).toMatchObject({ status: 'create', expected });
  expect(assessLifecycle({ ...write, state: 'partial' }).status).toBe('create-missing');
  expect(assessLifecycle({ ...write, project: project({ template, expected, actual: expected }) }).create).toEqual([]);
  const crlf = { ...template, eol: 'CRLF' };
  expect(assessLifecycle({ ...request, project: project({ ...entry, template: crlf }) }).expected)
    .toBe(digest('一\r\n二\r\n'));
  for (const change of [{ version: '' }, { encoding: 'ansi' }, { eol: 'system' }, { text: null },
    { text: 'changed' }, { eol: 'CRLF' }]) {
    expect(assessLifecycle({ ...write, project: project({ expected, template: { ...template, ...change } }) }))
      .toMatchObject({ status: 'pause', create: [] });
  }
  expect(assessLifecycle({ ...write, project: project({ template, expected, actual: 'user-change' }) }))
    .toMatchObject({ status: 'pause', error: 'conflict' });
});

test('embedded requires a versioned mapping and matching target build receipt', () => {
  const adapter = { version: ruleVersion, target: 'board-A' };
  const typed = { ...present, type: 'embedded', adapter };
  const buildReceipt = { target: 'board-A', sourceDigest: 's1', path: 'demo.csproj',
    actual: 's2', exitCode: 0, evidence: 'build.log' };
  const sample = { ...verify, ruleVersion, verifier: 'reviewer', project: typed, buildReceipt,
    checks: { targetBuild: true, signed: true } };
  expect(assessLifecycle(sample).status).toBe('accepted');
  for (const invalid of [{ ruleVersion: undefined }, { ruleVersion: 'future' },
    { project: { ...typed, adapter: null } }, { project: { ...typed, type: 'future' } },
    { project: { ...typed, adapter: { ...adapter, version: 'unknown' } } },
    { checks: verify.checks }, { checks: { targetBuild: true } }, { buildReceipt: undefined },
    ...Object.keys(buildReceipt).map(key => ({ buildReceipt: { ...buildReceipt, [key]: 'different' } }))
      .filter(item => item.buildReceipt.evidence === 'build.log'),
    { buildReceipt: { ...buildReceipt, evidence: '' } }]) {
    expect(assessLifecycle({ ...sample, ...invalid }).status).toBe('pause');
  }
});

test('new contract separates independent verification from approval and fails closed on unknown versions', () => {
  expect(assessLifecycle({ ...verify, ruleVersion, verifier: 'reviewer' }).status).toBe('accepted');
  for (const verifier of [undefined, 'unknown', verify.actor]) {
    expect(assessLifecycle({ ...verify, ruleVersion, verifier }).status).toBe('pause');
  }
  expect(assessLifecycle({ ...verify, ruleVersion: 'future' }).status).toBe('pause');
  expect(assessLifecycle({ ...verify, ruleVersion: '2.1.0' }).status).toBe('accepted');
});

test.each([' pEnding ', ' UNKNOWN ', '  unVERIFIED ', 'None '])('2.1.1 rejects placeholder %p', value => {
  const confirmed = { ...verify, ruleVersion, verifier: 'peer' };
  const embedded = {
    ...confirmed, project: { ...present, type: 'embedded', adapter: { version: ruleVersion, target: 'board' } },
    checks: { targetBuild: true, signed: true },
    buildReceipt: { target: 'board', sourceDigest: 's1', path: 'demo.csproj', actual: 's2', exitCode: 0, evidence: 'log' }
  };
  for (const input of [
    { ...confirmed, verifier: value }, { ...confirmed, actor: value },
    { ...create, ruleVersion, project: project({}, { approvalRef: value }) },
    { ...embedded, buildReceipt: { ...embedded.buildReceipt, evidence: value } },
    { ...embedded, project: { ...embedded.project, adapter: { version: ruleVersion, target: value } },
      buildReceipt: { ...embedded.buildReceipt, target: value } }
  ]) expect(assessLifecycle(input).status).toBe('pause');
  expect(assessLifecycle({ ...create, project: project({}, { approvalRef: value }) }).status).toBe('create');
});

test('2.1.1 trims identity before checking separation of duties', () => {
  expect(assessLifecycle({ ...verify, ruleVersion, verifier: ' writer-A ' }).status).toBe('pause');
  expect(assessLifecycle({ ...verify, ruleVersion, actor: ' writer-A ', verifier: 'writer-A' }).status).toBe('pause');
});
