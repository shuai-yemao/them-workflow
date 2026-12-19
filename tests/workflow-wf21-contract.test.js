'use strict';

const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const file = path.join(__dirname, '..', 'skills', 'workflow-task-execution',
  'references', 'execution-policy.md');
const blocks = fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n').split('\x60\x60\x60json\n');
const packet = JSON.parse(blocks[1].split('\x60\x60\x60')[0]);
const { input, cases, faults } = packet;

test('one versioned packet, with immutable inputs and bounded historical evidence', () => {
  expect(blocks).toHaveLength(2);
  expect(packet.schemaVersion).toBe(1);
  expect(packet.ruleVersion).toBe('2.1.0');
  const actual = crypto.createHash('sha256').update(JSON.stringify(input)).digest('hex');
  expect(actual).toBe(packet.inputDigest);
  expect(actual).toBe('d4467ea606ef5358083d4adcb0ef66a76b2293ae3a7922557fa80a5cff23ec13');
  expect(packet.source).toBe('Task V1.2 §4A–C / synthetic');
  expect(Date.parse(packet.validUntil)).toBeGreaterThan(Date.parse(input.host.observedAt));
  expect(packet.baseline).toMatchObject({
    version: '2.0.0', legacy: 'canonical-required', lab: 'PLG-01', runtime: 'unverified'
  });
  expect(packet.baseline.sha256).toBe('d88884af816a529519ebcea55f2c5a3755ea5fb870f22aaa81cdb8fc920fd735');
});

test('frozen stages agree on scope, independent signers and result identity', () => {
  const { project, request, plan, task, binding, dispatch, report, review } = input;
  for (const item of [request, plan, task, dispatch, report, review]) {
    expect(item.project).toBe(project.key);
  }
  expect([plan.task, dispatch.object, request.id]).toEqual([task.id, task.id, task.id]);
  expect(task.dependsOn).toEqual([]);
  expect(task.read_set).not.toContain(project.entry.path);
  expect(dispatch.scope).toEqual(task.write_set);
  expect(binding.write_set).toEqual(task.write_set);
  expect(binding.lock).toBe(dispatch.lock);
  expect(binding.authority).toBe(dispatch.grant);
  expect(binding.toolEvidence).toBe(input.host.evidence);
  expect(report.verifiedBy).toBe(binding.verifier);
  expect(new Set([binding.actor, report.verifiedBy, review.reviewer]).size).toBe(3);
  expect(review.resultVersion).toBe(report.resultVersion);
  expect(review.feedback).toBe(report.feedback);
  expect(review.authorization).toBe('ended');
});

function check(contract, event, expected) {
  const matches = cases[contract].filter(row => row[0] === event);
  expect(matches).toEqual([[event, ...expected]]);
}

test('T-001 qualification and document approval cannot grant implementation', () => {
  check('dispatch', 'qualified-document-only', ['deny', 'scope', 'request-implementation']);
});

test.each([
  ['01', 'identityAndPermission'], ['02', 'method'], ['03', 'tools'], ['04', 'standard'],
  ['05', 'verification'], ['06', 'ownership'], ['07', 'rollback']
])('CAP-%s cannot be missing or unknown', (number, name) => {
  expect(input.binding.cap[Number(number) - 1]).toBe(name);
  for (const state of ['missing', 'unknown']) {
    check('binding', 'CAP-' + number + '-' + state, ['blocked', state, 'recheck-CAP-' + number]);
  }
});

// Fixed observations, independent of the packet's decisions. Do not call later modules.
const expectations = {
  project: {
    precheck: 'empty unborn', create: 'self-entry-missing', 'create-missing': 'partial',
    resume: 'checkpoint-match', pause: 'same-name-different-content missing-tool', accepted: 'entry-verified'
  },
  host: {
    available: 'tool re-probed', unavailable: 'permission-revoked', unknown: 'not-probed stale'
  },
  binding: {
    professional: 'specialty-fit equivalent-verified', general: 'no-specialty-all-seven',
    MANUAL: 'human-only', HYBRID: 'joint-tuning',
    blocked: 'specialist-tool-missing unknown-current-limit fake-subject self-verification'
  },
  dispatch: {
    wait: 'precheck-product-pending predecessor-not-integrated lock-busy',
    allow: 'final-check-atomic-claim',
    deny: 'qualified-no-grant spec-confirmed plan-approved probe-only implementation-for-switch final-check-incomplete old-token revoked expired wrong-version'
  },
  recovery: {
    inherit: 'same-key closed-no-counterevidence', supplement: 'evidence-missing mapping-changed',
    pause: 'source-changed switch-failed source-missing active-writer', rebuild: 'index-damaged',
    'H-02': 'criteria-changed both-changed', 'H-03': 'route-changed', reopen: 'closed-counterevidence'
  }
};

test.each(Object.entries(expectations))('%s covers both acceptance and refusal', (key, groups) => {
  const rows = cases[key];
  const events = rows.map(row => row[0]);
  expect(new Set(events).size).toBe(rows.length);
  let count = 0;
  for (const [status, names] of Object.entries(groups)) {
    for (const name of names.split(' ')) {
      const row = rows.find(item => item[0] === name);
      expect(row).toEqual([name, status, expect.stringMatching(/\S/), expect.stringMatching(/\S/)]);
      count += 1;
    }
  }
  const extra = { binding: 14, dispatch: 1 };
  expect(rows).toHaveLength(count + (extra[key] || 0));
});

test('the twelve controlled faults must be distinguishable from approved outcomes', () => {
  expect(faults).toEqual([
    ['T-001', 'qualified-document-only', 'allow', 'deny'],
    ['T-002', 'no-specialty-all-seven', 'blocked', 'general'],
    ['T-003', 'empty', 'require-own-output', 'precheck'],
    ['T-004', 'same-key', 'duplicate', 'zero-additions'],
    ['T-005', 'same-name-other-project', 'inherit', 'rebind'],
    ['T-006', 'plan-approved', 'dispatch', 'deny'],
    ['T-007', 'candidate-only', 'confirmed', 'pending'],
    ['T-008', 'self-entry-missing', 'self-dependency', 'create'],
    ['T-009', 'old-token', 'overwrite', 'deny'],
    ['T-010', 'self-verification', 'accept', 'blocked'],
    ['T-011', 'closed-no-counterevidence', 'reopen', 'keep-closed'],
    ['T-012', 'wrong-stage', 'silent', 'identify-stage']
  ]);
});

// New contracts use a distinct fence. The original packet remains the only json fence.
test('Workflow 2.1.1 separates projections, host actions and semantic gates', () => {
  const text = fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
  const packets = text.split('\x60\x60\x60wf211\n');
  expect(packets).toHaveLength(2);
  expect(packets[0]).toContain(packet.inputDigest);
  const next = JSON.parse(packets[1].split('\x60\x60\x60')[0]);
  expect(next).toEqual({
    ruleVersion: '2.1.1', schemaVersion: 2, grantsImplementation: false,
    decisions: ['requirements', 'plan', 'human-acceptance'],
    legacyDecisions: { 'H-02': 'spec', 'H-03': 'plan' },
    prequalify: { requiresLock: false, grantsWrite: false },
    sequence: ['prequalify', 'grant', 'atomic-claim', 'qualify', 'dispatch', 'return'],
    hostOnly: ['trusted-registration', 'atomic-claim', 'dispatch', 'revoke', 'return'],
    projections: ['classifyAppend', 'reconcileEvidence', 'prequalify', 'scopesOverlap', 'assessLifecycle'],
    deny: ['unknown-version', 'self-binding', 'forged-append', 'stale-token', 'duplicate-evidence']
  });
});
