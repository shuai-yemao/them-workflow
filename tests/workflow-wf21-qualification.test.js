'use strict';

const { qualify } = require('../skills/workflow-task-execution/scripts/qualification');

// Trusted host observations and the proposed binding are deliberately separate.
function sample() {
  return {
    ruleVersion: '2.1.0', inputDigest: 'snapshot-1', stage: 'execution',
    project: 'demo', task: 'D1', version: 'v1', operation: 'create', mode: 'general',
    actor: 'writer-A', verifier: 'checker-B', orchestrator: 'scheduler',
    method: 'guide@1', standard: 'standard@1', verification: 'replay red and green',
    write_set: ['demo.csproj'], lock: 'lock-1', risk: 'local', rollback: 'restore owned delta',
    host: {
      actor: 'writer-A', role: 'implementer', active: true, permitted: true,
      specialist: null, method: 'guide@1', standard: 'standard@1',
      verifier: 'checker-B', independent: true, writable: ['demo.csproj'], lock: 'lock-1',
      required: ['test'], resources: { test: { state: 'available', evidence: 'log-1' } },
      safety: 'verified', current: true
    },
    cap: {
      identityAndPermission: true, method: true, tools: true, standard: true,
      verification: true, ownership: true, rollback: true
    }
  };
}

test('all seven proven without a specialty allow general qualification, not a grant', () => {
  expect(qualify(sample())).toMatchObject({
    qualified: true, mode: 'general', gaps: [], actionAuthorized: false
  });
});

test.each(Object.keys(sample().cap))('%s must be proven independently', key => {
  for (const value of [undefined, 'unknown', false]) {
    const s = sample();
    if (value === undefined) delete s.cap[key];
    else s.cap[key] = value;
    expect(qualify(s)).toMatchObject({ mode: 'blocked', gaps: expect.arrayContaining([key]) });
  }
});

function professional() {
  const s = sample();
  s.host.specialist = { id: 'scope', version: '1', canonical: true, evidence: 'fit-1' };
  s.owner_skill = 'scope';
  s.skillVersion = '1';
  return s;
}

test('prefer a resolved specialty, even when general was proposed', () => {
  expect(qualify(professional())).toMatchObject({ mode: 'professional', owner_skill: 'scope' });
  const legacy = professional();
  delete legacy.mode;
  expect(qualify(legacy).mode).toBe('professional');
  delete legacy.host.specialist;
  expect(qualify(legacy).mode).toBe('blocked');
  const missing = sample();
  delete missing.mode;
  expect(qualify(missing).mode).toBe('blocked');
});

test('a missing specialist resource requires a proven equivalent', () => {
  const s = professional();
  s.host.resources.test.state = 'unavailable';
  expect(qualify(s).mode).toBe('blocked');
  s.host.resources.test.equivalent = { verified: true, evidence: 'log-2', operation: 'create' };
  expect(qualify(s).mode).toBe('professional');
  s.host.resources.test.equivalent.operation = 'publish';
  expect(qualify(s).mode).toBe('blocked');
});

test.each([
  ['fake actor', s => { s.actor = 'fake'; }],
  ['orchestrator', s => { s.orchestrator = s.actor; }],
  ['self-signature', s => { s.verifier = s.actor; }],
  ['stale', s => { s.host.current = false; }],
  ['unknown current limit', s => { s.host.safety = 'unknown'; }],
  ['unknown tool', s => { delete s.host.resources.test; }],
  ['missing license', s => { s.host.required.push('license'); }],
  ['no independent verifier', s => { s.host.independent = false; }],
  ['unregistered skill', s => { s.owner_skill = 'invented'; }],
  ['wrong standard', s => { s.standard = 'other@1'; }],
  ['unversioned method', s => { s.host.method = s.method = 'guide'; }],
  ['invalid lock', s => { s.lock = 'other'; }],
  ['out of scope', s => { s.write_set.push('other'); }],
  ['missing recovery', s => { delete s.rollback; }],
  ['blanket permission denied', s => { s.host.permitted = false; }],
  ['bogus mode', s => { s.mode = 'auto'; }]
])('refuse %s', (_, change) => {
  const s = sample();
  change(s);
  const result = qualify(s);
  expect(result.qualified).toBe(false);
  expect(result.gaps.length).toBeGreaterThan(0);
  expect(result.recovery.length).toBeGreaterThan(0);
});

test.each(['MANUAL', 'HYBRID'])('%s requires a separately identified handoff', mode => {
  const s = sample();
  s.mode = mode;
  expect(qualify(s).mode).toBe('blocked');
  s.host.operator = 'person-E';
  s.handoff = {
    operator: 'person-E', input: 'trace', step: 'measure', expected: 'bounded',
    stop: 'overload', return: 'report', resume: 'independent replay'
  };
  expect(qualify(s)).toMatchObject({ mode, actionAuthorized: false, awaitingReturn: true });
  delete s.handoff.stop;
  expect(qualify(s).mode).toBe('blocked');
});

test('action evidence is versioned, actor-bound and revocable; no lock is acquired', () => {
  const s = sample();
  const grant = {
    project: s.project, task: s.task, version: s.version, operation: s.operation,
    actor: s.actor, scope: [...s.write_set], active: true, source: 'event-2',
    inputDigest: s.inputDigest
  };
  expect(qualify({ ...s, grant }).actionAuthorized).toBe(true);
  for (const wrong of [{ actor: 'other' }, { active: false }, { version: 'old' },
    { operation: 'plan' }, { scope: [] }, { project: 'different' }, { inputDigest: 'old' }]) {
    expect(qualify({ ...s, grant: { ...grant, ...wrong } })).toMatchObject({
      qualified: true, actionAuthorized: false
    });
  }
});

test('no ambient authority, mutating input or hidden calls', () => {
  const s = sample();
  const before = JSON.stringify(s);
  const trap = jest.fn(() => { throw new Error('side effect'); });
  const a = qualify({ ...s, dispatch: trap, write: trap, grantAccess: trap });
  expect(a).toEqual(qualify(s));
  expect(trap).not.toHaveBeenCalled();
  expect(JSON.stringify(s)).toBe(before);
  expect(qualify(null).mode).toBe('blocked');
  const source = require('node:fs').readFileSync(require.resolve(
    '../skills/workflow-task-execution/scripts/qualification'), 'utf8');
  expect(source).not.toMatch(/\b(require|import|process|fetch|globalThis|eval)\b/);
});

describe.each(['method', 'standard'])('versioned %s evidence', field => {
  test.each([
    'guide@unknown', 'guide@   ', 'unknown@1', '   @1', 'pending', 'pending@1',
    'guide@ Pending ', ' UNVERIFIED @1', 'guide@none', 'guide@1@2', 'guide@', '@1'
  ])('rejects matching placeholder or malformed reference %j', value => {
    const s = sample();
    s[field] = value;
    s.host[field] = value;
    expect(qualify(s)).toMatchObject({ mode: 'blocked', qualified: false, gaps: [field] });
  });

  test.each(['guide@1', 'my guide@v2.1-rc.1', 'teams/rules@2026.12'])(
    'preserves matching versioned reference %j', value => {
      const s = sample();
      s[field] = value;
      s.host[field] = value;
      expect(qualify(s)).toMatchObject({ mode: 'general', qualified: true, gaps: [] });
    }
  );
});
