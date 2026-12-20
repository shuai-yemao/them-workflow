'use strict';

const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { createHash } = require('node:crypto');
const { recoverLocal, projectReview, reconcileEvidence } = require('../skills/workflow-task-execution/scripts/recovery');
const { qualify } = require('../skills/workflow-task-execution/scripts/qualification');
const hash = data => createHash('sha256').update(data).digest('hex');

test('SM-16: a bound plan, an operation grant and qualification remain distinct', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'wf-b2-'));
  try {
    const docs = path.join(root, '.ai', 'spec-workflow-docs');
    fs.mkdirSync(docs, { recursive: true });
    const file = path.join(docs, 'PLAN-B2.md');
    fs.writeFileSync(file, 'B2 v1.1\n');
    const digest = hash('B2 v1.1\n');
    const source = { project: 'demo', digest, version: 'v1.1', tasks: [{ id: 'B2' }],
      files: { 'PLAN-B2.md': digest }, decision: { ruleVersion: '2.1.1', gate: 'H-02' } };
    const registry = { id: 'local', root, recordHash: hash(JSON.stringify(source)) };
    const restore = snapshot => recoverLocal({ source: snapshot, project: 'demo', currentDigest: digest,
      target: '2.1.1' }, root, registry);
    const result = restore(structuredClone(source));
    expect(result).toMatchObject({ status: 'preview', executionAuthorized: false });
    expect(projectReview(result.record.decision)).toEqual({ meaning: 'plan', executionAuthorized: false });
    const action = { project: 'demo', version: 'v1.1', task: 'B2', actor: 'A', operation: 'edit',
      inputDigest: result.record.digest };
    const request = { ...action, write_set: ['owned.md'], ruleVersion: '2.1.1' };
    const grant = { ...action, active: true, source: 'separate decision', scope: ['owned.md'] };
    for (const candidate of [undefined, { ...grant, task: 'B1' }, { ...grant, inputDigest: 'old' }]) {
      expect(qualify({ ...request, grant: candidate }).actionAuthorized).toBe(false);
    }
    // A matching grant alone cannot satisfy the missing host checks.
    expect(qualify({ ...request, grant })).toMatchObject({ actionAuthorized: true, qualified: false });
    expect(restore({ ...source, decision: { ruleVersion: '2.1.0', gate: 'H-03' } }))
      .toMatchObject({ reason: 'project-mismatch', executionAuthorized: false });
    expect(fs.readdirSync(docs)).toEqual(['PLAN-B2.md']);
    expect(hash(fs.readFileSync(file))).toBe(digest);
    fs.appendFileSync(file, 'review receipt only\n');
    expect(restore(source)).toMatchObject({ reason: 'source-changed', executionAuthorized: false });
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

// Synthetic receipts exercise reconciliation only, not a host, a search or a template write.
test('B2: stale prompts, unavailable sources and unauthorized actions cannot mask each other', () => {
  const expected = [
    ['R-04', 'V-09', 'FAST', 'prompt'], ['R-07', 'V-10', 'offline', 'query'],
    ['R-07', 'V-31', 'conflict', 'manual'], ['R-07', 'V-32', 'permissions', 'rights']
  ].map(([requirement, id, variant, input]) => ({ requirement, id, variant, version: 'v1.1', inputDigest: hash(input) }));
  const observed = (id, variant, input, status = 'pass') => ({
    requirement: id === 'V-09' ? 'R-04' : 'R-07', id, variant, inputDigest: hash(input), version: 'v1.1', status
  });
  const rows = [observed('V-32', 'permissions', 'rights'), observed('V-31', 'conflict', 'manual'),
    observed('V-10', 'offline', 'query'), observed('V-09', 'FAST', 'prompt')];
  expect(reconcileEvidence(expected, rows).ok).toBe(true);
  const altered = [observed('V-32', 'permissions', 'rights', 'fail'),
    observed('V-31', 'conflict', 'superseded'), rows[1], { ...rows[3], version: 'v1.0' }];
  const result = reconcileEvidence(expected, altered);
  expect(result.ok).toBe(false);
  for (const [category, id] of [['missing', 'V-10'], ['duplicate', 'V-31'], ['failed', 'V-32'],
    ['stale', 'V-09'], ['stale', 'V-31']]) expect(result[category]).toContainEqual(expect.stringContaining(id));
});

test.each([
  ['SPI', /同名.{0,35}歧义/, /原预算.{0,20}集中.{0,10}问/, /非关键.{0,20}跳过/],
  ['经验与当前实测', /经验.{0,15}不.{0,15}替代.{0,15}实测/, /不.{0,12}(?:改写|改变).{0,12}需求原话/],
  ['两版手册', /手册.{0,35}版本.{0,30}适用/, /冲突.{0,30}不.{0,8}投票/],
  ['同源转载', /同源.{0,15}转载.{0,20}(?:去重|一份|一次|不重复)/],
  ['来源缺失', /来源缺失.{0,35}unverified/, /仅阻塞.{0,20}(?:依赖|相关|受影响)/],
])('B4 challenge evidence: %s', (_, ...rules) => {
  const source = fs.readFileSync(path.join(__dirname, '../skills/workflow-requirements-challenge/SKILL.md'), 'utf8');
  for (const rule of rules) expect(source).toMatch(rule);
});
