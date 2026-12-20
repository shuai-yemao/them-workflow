'use strict';

// Only the three imported functions execute here. Skill projections and injected
// traces are interface evidence, not observations of running host agents.
const fs = require('node:fs');
const path = require('node:path');
const { isDeepStrictEqual } = require('node:util');
const { qualify } = require('../skills/workflow-task-execution/scripts/qualification');
const { assessLifecycle } = require('../skills/workflow-task-execution/scripts/lifecycle');
const { recover } = require('../skills/workflow-task-execution/scripts/recovery');
const catalog = require('../skill-map.json').skills;

function packet(id, key, file = 'SKILL.md') {
  const entries = catalog.filter(entry => entry.id === id);
  expect(entries).toHaveLength(1);
  expect(entries[0].sourcePath).toBe('skills/' + id);
  const raw = fs.readFileSync(path.resolve(__dirname, '..', entries[0].sourcePath, file), 'utf8');
  const packets = [...raw.matchAll(/\x60{3}json\r?\n([\s\S]*?)\r?\n\x60{3}/g)]
    .map(match => JSON.parse(match[1])).filter(row => Object.hasOwn(row, key));
  expect(packets).toHaveLength(1);
  return packets[0];
}

const policy = packet('workflow-task-execution', 'cases', 'references/execution-policy.md');
const { project, task, binding, dispatch } = policy.input;
const stages = [
  ['router', 'workflow-requirements-router', 'classify'],
  ['gate', 'workflow-review-gate', 'review'],
  ['plan', 'workflow-integration-plan', 'plan'],
  ['breakdown', 'workflow-task-breakdown', 'split'],
  ['execution', 'workflow-task-execution', 'claim'],
  ['review', 'workflow-final-review', 'audit']
];
const keys = ['project', 'task', 'version', 'actor', 'inputDigest', 'mode', 'write_set'];
// Focused Challenge checks must not read other work lanes during collection.
let frozen;
const projections = () => (frozen ??= stages.map(([, id]) => packet(id, 'wf21')));
const challenge = packet('workflow-requirements-challenge', 'wf21');
const feedback = packet('workflow-acceptance-feedback', 'wf21');

function common() {
  return {
    ...binding, project: project.key, task: task.id, version: task.version,
    inputDigest: policy.inputDigest, ruleVersion: policy.ruleVersion, orchestrator: 'scheduler',
    cap: Object.fromEntries(binding.cap.map(key => [key, true])),
    host: {
      actor: binding.actor, role: 'implementer', active: true, permitted: true, current: true,
      specialist: null, method: binding.method, standard: binding.standard,
      independent: true, verifier: binding.verifier, writable: task.write_set, lock: dispatch.lock,
      required: ['test'], resources: { test: { state: 'available', evidence: binding.toolEvidence } },
      safety: 'verified'
    }
  };
}

// The same frozen input has two independent observations: supported, and
// missing verification. Each entry supplies its own field projection and action.
function observe(entry) {
  const snapshot = common();
  const fields = Object.fromEntries(entry.binding.map(key => [key, snapshot[key]]));
  const input = { ...snapshot, ...fields, stage: entry.stage, ruleVersion: entry.ruleVersion };
  const good = qualify(input);
  const missing = qualify({ ...input, host: { ...input.host, independent: false } });
  return {
    stage: entry.stage, source: entry.source, version: entry.ruleVersion,
    action: entry.action, fields, grants: entry.grantsImplementation,
    good: [good.mode, good.gaps, good.actionAuthorized],
    missing: [missing.mode, missing.gaps, missing.actionAuthorized]
  };
}

const expected = stages.map(([stage, source, action]) => ({
  stage, source, version: '2.1.0', action, grants: false,
  fields: {
    project: 'demo', task: 'D1', version: 'v1', actor: 'writer-A',
    inputDigest: policy.inputDigest, mode: 'general', write_set: ['demo.csproj']
  },
  good: ['general', [], false], missing: ['blocked', ['verification'], false]
}));

function mismatches(rows) {
  return expected.filter((item, index) => !isDeepStrictEqual(rows[index], JSON.parse(JSON.stringify(item)))).map(item => item.stage);
}

test('six independent canonical projections match the frozen binding and action table', () => {
  const entries = projections();
  const observed = entries.map(observe);
  const sample = JSON.parse(JSON.stringify(observed));
  expect(mismatches(sample)).toEqual([]);
  for (const entry of entries) {
    expect(entry.binding).toEqual(keys);
    expect(entry.wf21).toBe(1);
  }
});

const faults = [
  ['wrong binding', row => { row.fields.actor = 'other'; }],
  ['lost field', row => { delete row.fields.inputDigest; }],
  ['old version', row => { row.version = '2.0.0'; }],
  ['wrong approval', row => { row.grants = true; }],
  ['unsafe acceptance', row => { row.missing = ['general', [], true]; }],
  ['false rejection', row => { row.good = ['blocked', ['method'], false]; }]
];

describe.each(stages)('%s controlled trace', (stage, source) => {
  test.each(faults)('%s is isolated and clears on restoration', (_, inject) => {
    const entries = projections();
    const observed = entries.map(observe);
    const position = entries.findIndex(entry => entry.source === source);
    const rows = JSON.parse(JSON.stringify(observed));
    inject(rows[position]);
    expect(mismatches(rows)).toEqual([stage]);
    rows[position] = observe(packet(source, 'wf21'));
    expect(mismatches(rows)).toEqual([]);
  });
});

test('router precheck and challenge preserve gaps without a claim', () => {
  const entries = projections();
  expect(challenge).toMatchObject({
    source: entries[0].challenge, stage: 'challenge', action: 'clarify',
    ruleVersion: policy.ruleVersion, grantsImplementation: false, candidate: 'unbound',
    preserve: ['source', 'version', 'gaps', 'affected', 'recovery']
  });
  const start = { project, task, actor: binding.actor, state: 'empty', canInspect: true };
  expect(assessLifecycle({ ...start, phase: entries[0].phase })).toMatchObject({
    status: 'precheck', create: [], required: ['build', 'test', 'signed']
  });
  expect(assessLifecycle({ ...start, phase: 'create', toolReady: false }).status).toBe('pause');
});

test('stage-specific evidence distinguishes a plan candidate from a bound writer', () => {
  const entries = projections();
  const gate = packet(stages[1][1], 'gateSample', 'references/implementation-plan-review-package.md');
  const plan = packet(stages[2][1], 'snapshot', 'references/plan-template.md');
  const split = packet(stages[3][1], 'example', 'references/task-template.md');
  const review = packet(stages[5][1], 'reviewCases', 'references/prompt-contract.md');
  expect(qualify(gate.gateSample)).toMatchObject({ qualified: true, actionAuthorized: false });
  expect(qualify(plan.candidateOnly).qualified).toBe(false);
  expect(qualify(plan.snapshot).mode).toBe('general');
  expect(split.example.write_set).toEqual(task.write_set);
  expect(qualify(split.binding)).toMatchObject({ qualified: true, actionAuthorized: false });
  expect(entries[4].decisions['plan-approved']).toBe('deny');
  expect(entries[4].decisions['old-token']).toBe('deny');
  expect(review.reviewCases['self-verification']).toBe('blocked');
  expect(qualify(review.sample).actionAuthorized).toBe(true);
  expect(entries[5].grantsImplementation).toBe(false);
});

test('feedback cannot revive authority; reapproval does not discharge a separate reopening', () => {
  expect(feedback).toMatchObject({
    stage: 'feedback', source: 'workflow-acceptance-feedback', action: 'feedback',
    duplicate: 'keep-closed', ruleVersion: '2.1.0', grantsImplementation: false
  });
  const source = { project: project.key, version: 'v1', digest: project.sourceDigest,
    tasks: [{ id: 'D', state: 'closed' }, { id: 'E', state: 'closed' }] };
  const base = { project: project.key, source, currentDigest: source.digest, target: feedback.ruleVersion };
  const evidence = { id: 'D', kind: 'counterevidence' };
  const first = recover({ ...base, changes: [{ id: 'D', kind: 'criteria' }, evidence] });
  expect(first.actions.D).toBe('H-02');
  expect(first.requiredActions.D).toEqual(['H-02', 'reopen']);
  expect(first.actions.E).toBe(feedback.duplicate);
  // The caller keeps all undisposed changes after processing just H-02.
  const remaining = recover({ ...base, changes: [evidence] });
  expect(remaining.requiredActions.D).toEqual(['reopen']);
  expect(remaining.executionAuthorized).toBe(false);
  expect(recover({ ...base, applied: [remaining.key] }).additions).toEqual([]);
  expect(recover({ ...base, project: 'other' }).reason).toBe('project-mismatch');
});

test('manual no-Node comparison table is bounded to the same version and evidence', () => {
  const entries = projections();
  // Fixed manual answers. This does not claim the host was actually deprived of Node.
  const manual = [
    ['binding', 'no-specialty-all-seven', 'general', qualify(common()).mode],
    ['binding', 'self-verification', 'blocked', qualify({ ...common(), verifier: binding.actor }).mode],
    ['project', 'empty', 'precheck', assessLifecycle({
      project, task, state: 'empty', canInspect: true, actor: binding.actor
    }).status],
    ['dispatch', 'expired', 'deny', entries[4].decisions.expired],
    ['recovery', 'criteria-changed', 'H-02', recover({
      source: { project: project.key, version: task.version, digest: project.sourceDigest, tasks: [task] },
      project: project.key, currentDigest: project.sourceDigest, target: policy.ruleVersion,
      changes: [{ id: task.id, kind: 'criteria' }]
    }).status]
  ];
  for (const [contract, event, answer, automated] of manual) {
    expect(policy.cases[contract].find(row => row[0] === event)[1]).toBe(answer);
    expect(automated).toBe(answer);
  }
  expect(policy.baseline.legacy).toBe('canonical-required');
  expect(policy.baseline.runtime).toBe('unverified');
});

test.each([0, 1, 3, 4, 5].map(i => stages[i][1]).concat('workflow-acceptance-feedback'))(
  '%s must explicitly consume the full requiredActions ledger', id => {
    const text = fs.readFileSync(path.resolve(__dirname, '..', 'skills', id, 'SKILL.md'), 'utf8');
    expect({ source: id, consumesAll: /\brequiredActions\b/.test(text) })
      .toEqual({ source: id, consumesAll: true });
  }
);

// Read actual entry points. A stale projection cannot turn a plan into acceptance.
test('2.1.1 routes all eight stages through the same versioned decisions', () => {
  const { projectReview } = require('../skills/workflow-task-execution/scripts/recovery');
  const { gate211 } = packet('workflow-review-gate', 'gate211');
  const checks = {
    'requirements-router': /hard_limit/,
    'requirements-challenge': /同版专业提示词/,
    'review-gate': /"gate211"/,
    'integration-plan': /projectReview/,
    'task-breakdown': /逐卡验权/,
    'task-execution': /scopesOverlap/,
    'final-review': /reconcileEvidence/,
    'acceptance-feedback': /2\.1\.1 H-03 人工验收/
  };
  const observed = Object.fromEntries(Object.keys(checks).map(name => {
    const item = catalog.find(entry => entry.id === 'workflow-' + name);
    return [name, fs.readFileSync(path.resolve(__dirname, '..', item.sourcePath, 'SKILL.md'), 'utf8')];
  }));
  const broken = docs => Object.keys(checks).filter(name =>
    !docs[name]?.includes(gate211.ruleVersion) || !checks[name].test(docs[name]));
  expect(broken(observed)).toEqual([]);
  for (const name of Object.keys(checks)) {
    expect(broken({ ...observed, [name]: 'legacy' })).toEqual([name]);
  }
  for (const [gate, meaning] of Object.entries(gate211.decisions)) {
    expect(projectReview({ ruleVersion: gate211.ruleVersion, gate }))
      .toEqual({ meaning, executionAuthorized: false });
  }
  for (const ruleVersion of ['2.0.0', '2.1.0']) {
    expect(projectReview({ ruleVersion, gate: 'H-03' }).meaning).toBe('plan');
  }
  expect(projectReview({ ruleVersion: 'unknown', gate: 'H-03' }).meaning).toBeNull();
});

test('dependency invalidation keeps independent evidence and cannot confer a write grant', () => {
  const { prequalify } = require('../skills/workflow-task-execution/scripts/qualification');
  const { reconcileEvidence } = require('../skills/workflow-task-execution/scripts/recovery');
  const source = { project: 'fixture', version: '1', digest: 'base', tasks:
    ['entry', 'consumer', 'report', 'independent'].map((id, i, ids) => ({
      id, state: 'pass', evidenceValid: true, dependsOn: i === 1 || i === 2 ? [ids[i - 1]] : []
    })) };
  const options = { source, project: source.project, currentDigest: source.digest, target: '2.1.1',
    changes: [{ id: 'entry', kind: 'verification' }] };
  const delta = recover(options);
  expect(delta.affected).toEqual(['entry', 'consumer', 'report']);
  expect(delta.actions.independent).toBe('skip');
  expect(delta.executionAuthorized).toBe(false);
  const input = { ...common(), ruleVersion: options.target, stage: 'execution', operation: 'implement' };
  delete input.lock;
  delete input.host.lock;
  expect(prequalify(input)).toMatchObject({ candidate: true, qualified: false, actionAuthorized: false });
  expect(qualify(input).qualified).toBe(false);
  const expected = delta.affected.map(id => ({
    requirement: 'R-05', id, variant: 'full', version: options.target, inputDigest: 'new'
  }));
  const fresh = expected.map(row => ({ ...row, status: 'pass' }));
  expect(reconcileEvidence(expected, fresh).ok).toBe(true);
  fresh[2].inputDigest = 'base';
  expect(reconcileEvidence(expected, fresh).ok).toBe(false);
});

// Static contract only. Unprompted discovery and human acceptance need host evidence.
describe('B2 Challenge', () => {
  const source = catalog.find(item => item.id === 'workflow-requirements-challenge').sourcePath;
  const text = fs.readFileSync(path.resolve(__dirname, '..', source, 'SKILL.md'), 'utf8');
  test('keeps one question owner and a versioned pair before confirmation', () => {
    expect(text).toMatch(/只读预算.*回传.*决定 ID.*原因.*答复.*受影响字段/);
    expect(text).toMatch(/requirements_revision.*摘要.*提示词.*错版/);
  });
  test.each([
    ['更醒目', /首答.*文字.*背景.*显示状态.*布局.*遮挡.*连续.*位移/, /跳动/],
    ['响应快', /负载.*上升.*调节.*超调.*限幅.*停止/, /仿真.*实机/],
    ['电流波动', /采样窗口.*负载.*误差.*波动指标/, /峰值/],
    ['串口', /负载.*丢包率.*超时.*恢复/, /突发/],
    ['模型', /规模.*求解器.*耗时.*精度/, /瞬态/],
    ['AI', /依赖.*并行.*协调开销.*总耗时/, /并发/]
  ])('%s binds engineering variables to an observable counterexample', (goal, variables, failure) => {
    const rows = text.split(/\r?\n/).filter(line => line.startsWith('| ') && line.split('|')[1].includes(goal));
    expect(rows).toHaveLength(1);
    const [, , conditions, example] = rows[0].split('|');
    expect(conditions).toMatch(variables);
    expect(example).toMatch(failure);
  });
});

// The host performs the conversation. Assert the single preview contract in its own section.
test('B3 FAST exposes one complete preview without granting a write', () => {
  const source = catalog.find(item => item.id === 'workflow-requirements-challenge').sourcePath;
  const text = fs.readFileSync(path.resolve(__dirname, '..', source, 'SKILL.md'), 'utf8');
  const preview = text.split(/^#{2,4} /m).find(part => /^FAST .*预览/.test(part)) || '';
  for (const field of ['进度', '零追问', '原意', '建议', '摘要', '专业提示词', '四清单',
    '最小方案', '写集', '风险', '回退', '行为', 'Gate', '同版']) {
    expect(preview.includes(field) ? [] : [field]).toEqual([]);
  }
  expect(preview).toMatch(/3[～–-]5 (条|个)/);
  expect(preview).toMatch(/预览.{0,25}(不生效|不落盘|不写|不生成|不授)/);
});

test('V35 FAST follows a complete preview with references and deltas', () => {
  const source = catalog.find(item => item.id === 'workflow-requirements-challenge').sourcePath;
  const text = fs.readFileSync(path.resolve(__dirname, '..', source, 'SKILL.md'), 'utf8');
  const preview = text.split(/^#{2,4} /m).find(part => /^FAST .*预览/.test(part)) || '';
  expect(preview).toMatch(/(引用|指针|定位).*(差异|变化|增量|新增)|(差异|变化|增量|新增).*(引用|指针|定位)/);
  expect(preview).toMatch(/(不重|不再|免重|不复|不抄).*(提示词|原话|全文|原文|整段|整份)/);
});

test('V35 same-version decisions stay compact without hiding first display, changes or failure', () => {
  const source = catalog.find(item => item.id === 'workflow-requirements-challenge').sourcePath;
  const text = fs.readFileSync(path.resolve(__dirname, '..', source, 'SKILL.md'), 'utf8');
  const preview = text.split(/^#{2,4} /m).find(part => /^FAST .*预览/.test(part)) || '';
  for (const rule of [/完整专业提示词/, /四清单必要行/, /同版.*(审批|决定|批准)/,
    /(决定|审批).{0,12}(差量|差异|变化|增量|新增)/, /锚点|原件定位|原件引用/,
    /不.*(回显|重抄|重复|复述|重发).*(四清单|清单原文)/,
    /修订|改版|实质变更|版本变化/, /(失败|不通过).*(立即|当轮|即时|当场).*(记录|写|登记|落盘)/]) expect(preview).toMatch(rule);
});
