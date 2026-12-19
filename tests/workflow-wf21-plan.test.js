'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { qualify } = require('../skills/workflow-task-execution/scripts/qualification');
const { assessLifecycle } = require('../skills/workflow-task-execution/scripts/lifecycle');

function packets(relative) {
  const raw = fs.readFileSync(path.join(__dirname, '../skills', relative), 'utf8');
  return [...raw.matchAll(/\x60{3}json\r?\n([\s\S]+?)\r?\n\x60{3}/g)].map(match => JSON.parse(match[1]));
}

const [baseline] = packets('workflow-task-execution/references/execution-policy.md');
const entry = packets('workflow-integration-plan/SKILL.md').find(p => p.wf21 === 1) || {};
const template = packets('workflow-integration-plan/references/plan-template.md').find(p => p.wf21 === 1) || {};

test('an unprobed candidate is pending, never an actual signer', () => {
  const fault = baseline.faults.find(([id]) => id === 'T-007');
  expect(template?.candidateOnly?.status ?? fault[2]).toBe('pending');
  expect(template.candidateOnly.actor).toBeNull();
  expect(template.candidateOnly.candidate).toBe(baseline.input.plan.candidate);
  expect(qualify(template.candidateOnly).qualified).toBe(false);
});

test('the planning projection binds seven fields and grants no implementation rights', () => {
  expect(entry).toMatchObject({
    wf21: 1, stage: 'plan', source: 'workflow-integration-plan', action: 'plan',
    ruleVersion: '2.1.0', grantsImplementation: false,
    binding: ['project', 'task', 'version', 'actor', 'inputDigest', 'mode', 'write_set']
  });
  expect(template.snapshot.stage).toBe(entry.stage);
  expect(template.snapshot.ruleVersion).toBe(entry.ruleVersion);
  expect(template.snapshot.operation).toBe(entry.action);
  expect(entry.binding.map(key => template.snapshot[key])).toEqual([
    'demo', 'D1', 'v1', 'worker-B', baseline.inputDigest, 'general', ['demo.csproj']
  ]);
  expect(qualify(template.snapshot)).toMatchObject({ qualified: true, mode: 'general', actionAuthorized: false });
});

test('a proven professional wins and missing tools do not silently downgrade', () => {
  expect(template).toHaveProperty('snapshot');
  const s = template.snapshot;
  const skill = { canonical: true, id: 'domain', version: '1', evidence: 'matched' };
  const professional = { ...s, owner_skill: 'domain', skillVersion: '1', host: { ...s.host, specialist: skill } };
  expect(qualify(professional).mode).toBe('professional');
  expect(qualify({ ...professional, host: { ...professional.host, resources: {} } }).mode).toBe('blocked');
  expect(qualify({ ...s, actor: 'writer-A' }).qualified).toBe(false);
});

test('plan the entry and independent evidence for each project type before creation', () => {
  expect(template).toHaveProperty('profiles');
  const { project, task } = baseline.input;
  const expected = {
    'C#': ['build', 'test'], Python: ['run', 'test'], data: ['format', 'units', 'run', 'independentFormula', 'invalidData'],
    document: ['inputs', 'links', 'content'], MATLAB: ['license', 'run', 'numeric'],
    Simulink: ['license', 'compile', 'solver', 'sampling', 'signals'], mixed: ['layers', 'interfaces', 'integration']
  };
  expect(Object.keys(template.profiles).sort()).toEqual(Object.keys(expected).sort());
  for (const [type, keys] of Object.entries(expected)) {
    const profile = template.profiles[type];
    expect(profile.required).toEqual([...keys, 'signed']);
    expect(profile.reference).toEqual(expect.stringMatching(/\S/));
    const result = assessLifecycle({
      project: { ...project, type }, task, state: 'empty', actor: template.snapshot.actor,
      phase: 'precheck', canInspect: true
    });
    expect(result).toMatchObject({ status: 'precheck', create: [], required: profile.required });
  }
});

test('data baseline requires invalid number and wrong unit controls before sign-off', () => {
  const { project, task } = baseline.input;
  const data = template.profiles.data;
  expect(data.reject).toEqual([
    { sample: 'NaN,A', reason: 'non-finite' },
    { sample: '2,V', reason: 'expected-A' }
  ]);
  const checks = Object.fromEntries(data.required.map(key => [key, true]));
  const item = {
    project: { ...project, type: 'data', entry: { ...project.entry, actual: project.checkpoint.expected } },
    task, actor: template.snapshot.actor, state: 'existing', phase: 'verify',
    canInspect: true, toolReady: true, checks
  };
  expect(assessLifecycle(item).status).toBe('accepted');
  for (const key of ['units', 'invalidData']) {
    expect(assessLifecycle({ ...item, checks: { ...checks, [key]: false } }).status).toBe('pause');
  }
});

test('2.1.1 planning follows the semantic gate and has no implicit execution grant', () => {
  const { projectReview } = require('../skills/workflow-task-execution/scripts/recovery');
  const { prequalify } = require('../skills/workflow-task-execution/scripts/qualification');
  for (const name of ['SKILL.md', 'references/plan-template.md']) {
    const text = fs.readFileSync(path.join(__dirname, '../skills/workflow-integration-plan', name), 'utf8');
    expect(text).toMatch(/2\.1\.1.*H-01 需求确认.*H-02 方案审批.*H-03 人工验收/);
    expect(text).toContain('已同意范围不重复等待');
    expect(text).toContain('方案批准不授予实施或 Git 权限');
  }
  expect(projectReview({ ruleVersion: '2.1.1', gate: 'H-02' })).toEqual({
    meaning: 'plan', executionAuthorized: false
  });
  expect(prequalify({ ...template.snapshot, lock: null })).toMatchObject({
    qualified: false, actionAuthorized: false
  });
});
