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
