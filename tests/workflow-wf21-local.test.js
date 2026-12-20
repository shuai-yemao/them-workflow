'use strict';

const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { createHash } = require('node:crypto');
const { recoverLocal } = require('../skills/workflow-task-execution/scripts/recovery');
const hash = data => createHash('sha256').update(data).digest('hex');

test('local recovery rejects stale input and copied identity, allows an independently rebound checkout', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'wf21-id-'));
  const [a, b] = ['A', 'B'].map(id => path.join(dir, id, 'same'));
  try {
    for (const root of [a, b]) {
      fs.mkdirSync(path.join(root, '.ai', 'spec-workflow-docs'), { recursive: true });
      fs.writeFileSync(path.join(root, '.ai', 'spec-workflow-docs', 'TASK.md'), 'original');
    }
    const source = { project: 'same', digest: 'old', version: '1', tasks: [],
      approvals: ['H-02'], files: { 'TASK.md': hash('original') } };
    const opts = { project: 'same', source, currentDigest: 'old', target: '2.1' };
    const binding = { root: a, id: 'project-1', recordHash: hash(JSON.stringify(source)) };
    expect(recoverLocal(opts, a, binding).status).toBe('preview');
    expect(recoverLocal(opts, b, binding)).toMatchObject({ status: 'pause', executionAuthorized: false });
    expect(recoverLocal(opts, b, binding).record).toBeUndefined();
    expect(recoverLocal(opts, b, { ...binding, root: b }).status).toBe('preview');
    expect(recoverLocal(opts, a, null).status).toBe('pause');
    fs.writeFileSync(path.join(a, '.ai', 'spec-workflow-docs', 'TASK.md'), 'changed');
    expect(recoverLocal(opts, a, binding).status).toBe('pause');
    expect(recoverLocal({ ...opts, source: { ...source, approvals: [] } }, b,
      { ...binding, root: b }).status).toBe('pause');
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

const { classifyAppend } = require('../skills/workflow-task-execution/scripts/recovery');

test('local appends require trusted bytes, rights and canonical execution-only receipts', () => {
  const before = Buffer.from('原文\n');
  const receipt = { kind: 'execution', task: 'T-001', attempt: 1, result: 'pass', evidence: hash('proof') };
  const line = JSON.stringify(receipt) + '\n';
  const after = Buffer.concat([before, Buffer.from(line)]);
  const base = { identity: 'lab', trusted: true, canRegister: true, priorDigest: hash(before),
    before, after, taskIds: ['T-001'] };
  const delta = classifyAppend(base);
  expect(delta).toMatchObject({ status: 'register', digest: hash(after), executionAuthorized: false });
  expect(classifyAppend({ ...base, applied: [delta.key] }).status).toBe('inherit');
  expect(classifyAppend({ ...base, identity: 'other' }).key).not.toBe(delta.key);
  for (const patch of [
    { trusted: false }, { canRegister: false }, { taskIds: [] }, { priorDigest: hash('other') },
    { after: '改文\n' + line }, { after: before }, { after: Buffer.concat([after, Buffer.from([255])]) },
    ...['批准 H-03\n', 'grant\n', '新需求\n', line.slice(0, -1), line + line,
      line.replace('execution', 'approval'), line.replace('pass', 'grant'),
      line.replace('1,', '0,'), line.replace('pass', 'pass","grant":"yes'),
      line.replace('pass', 'grant","result":"pass')].map(tail => ({ after: before + tail }))
  ]) {
    expect(classifyAppend({ ...base, ...patch })).toMatchObject({ status: 'pause', executionAuthorized: false });
  }
});

test('B3 K keeps one scoped handoff for routing, decisions, evidence and measurement', () => {
  const rcp = fs.readFileSync(path.join(__dirname,
    '../skills/workflow-requirements-router/references/rcp-template.md'), 'utf8');
  for (const field of ['项目键', '输入摘要', '规则版本', '风险', '用户选择', '展示版本',
    '决定原话', '证据指针', '验收 ID', '原始证据标识', '计量', '未知']) {
    expect(rcp.includes(field) ? [] : [field]).toEqual([]);
  }
  expect(rcp).toMatch(/FAST.{0,25}(不代表|不等于|不授予|≠).{0,12}方案/);
  expect(rcp).toMatch(/资格.{0,22}授权|授权.{0,22}资格/);
});

test('B3 K rejects stale or incomplete sources and keeps gate meaning versioned', () => {
  const { recover, projectReview } = require('../skills/workflow-task-execution/scripts/recovery');
  const source = { project: 'p', version: 'v2', digest: 'new', tasks: [] };
  const options = { source, project: 'p', currentDigest: 'new', target: '2.1.1' };
  expect(recover(options)).toMatchObject({ status: 'preview', executionAuthorized: false });
  for (const change of [{ currentDigest: 'old' }, { source: { ...source, version: '' } }]) {
    expect(recover({ ...options, ...change })).toMatchObject({ status: 'pause', executionAuthorized: false });
  }
  for (const [ruleVersion, meaning] of [['2.1.0', 'plan'], ['2.1.1', 'human-acceptance'], ['', null]]) {
    expect(projectReview({ ruleVersion, gate: 'H-03' })).toEqual({ meaning, executionAuthorized: false });
  }
});
