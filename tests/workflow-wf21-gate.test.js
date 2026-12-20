'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { qualify } = require('../skills/workflow-task-execution/scripts/qualification');
const { recover } = require('../skills/workflow-task-execution/scripts/recovery');

const read = name => fs.readFileSync(path.resolve(__dirname, '../skills/workflow-review-gate', name), 'utf8');
const gate = read('SKILL.md');
const template = read('references/implementation-plan-review-package.md');
function projection(text, prefix) {
  const rows = text.split(/\r?\n/).filter(line => line.startsWith(prefix));
  expect(rows).toHaveLength(1);
  return JSON.parse(rows[0]);
}

test('plan approval by itself never dispatches implementation', () => {
  const legacy = gate.includes('H-03 方案批准后不设置例行用户审查；Task、执行、AI 审查、测试和最终检查由下游自动完成。');
  const dispatch = legacy || projection(gate, '{"wf21":').grantsImplementation;
  expect(dispatch).toBe(false);
});

test('gate binding is pinned to review and carries no implementation grant', () => {
  const event = projection(gate, '{"wf21":');
  expect(event).toMatchObject({
    wf21: 1, stage: 'gate', source: 'workflow-review-gate', action: 'review', ruleVersion: '2.1.0',
    binding: ['project', 'task', 'version', 'actor', 'inputDigest', 'mode', 'write_set'],
    grantsImplementation: false
  });
  const s = projection(template, '{"gateSample":').gateSample;
  expect(s.stage).toBe(event.stage);
  expect(s.ruleVersion).toBe(event.ruleVersion);
  const observed = qualify(s);
  expect(observed).toMatchObject({ mode: 'general', qualified: true, actionAuthorized: false });
  const grant = {
    project: 'A', task: 'a', version: 'v1', operation: 'implement', actor: 'worker',
    inputDigest: 's1', active: true, source: 'separate-user-event', scope: ['a.md']
  };
  expect(qualify({ ...s, grant }).actionAuthorized).toBe(true);
  for (const operation of ['plan', 'review', 'probe', 'install', 'load', 'switch', 'restore']) {
    expect(qualify({ ...s, grant: { ...grant, operation } }).actionAuthorized).toBe(false);
    expect(qualify({ ...s, operation, grant }).actionAuthorized).toBe(false);
  }
  for (const change of [{project: 'B'}, {actor: 'other'}, {version: 'v2'}, {active: false},
    {inputDigest: 's2'}, {scope: ['b.md']}]) {
    expect(qualify({ ...s, grant: { ...grant, ...change } }).actionAuthorized).toBe(false);
  }
});

test('template decisions agree with independent changes and transitive impact', () => {
  const item = projection(template, '{"gateRecovery":').gateRecovery;
  expect(item.impact).toEqual({
    mapping: 'rebind', verification: 'reverify', route: 'H-03', criteria: 'H-02', scope: 'H-02'
  });
  for (const [kind, expected] of Object.entries(item.impact)) {
    const decision = recover({ ...item.input, changes: [{id: 'a', kind}] });
    expect(decision.affected).toEqual(['a', 'b', 'c']);
    expect(decision.actions.a).toBe(expected);
    expect(decision.actions.d).toBe('skip');
    expect(decision.review).toBe(expected.startsWith('H-') ? expected : null);
    expect(decision.executionAuthorized).toBe(false);
  }
  expect(recover({ ...item.input, project: 'B' }).reason).toBe('project-mismatch');
});

const { projectReview, reconcileEvidence } = require('../skills/workflow-task-execution/scripts/recovery');

test.each(['Standard', 'FAST'])('B2 %s checks the two readbacks against the frozen H-01 decision', mode => {
  const expected = ['summary', 'prompt'].map(id => ({
    requirement: 'R1', id, variant: mode, version: 'v2', inputDigest: 'd2'
  }));
  const entry = projection(template, '{"gateReadback":').gateReadback;
  const location = mode === 'FAST' ? 'FAST 同页版本区' : 'Standard Spec 需求章节下独立「专业提示词」小节';
  expect(entry.path[mode]).toBe(location);
  expect(gate).toContain(location);
  expect(template.split('{"gateReadback":')[0]).toContain(location);
  const rows = entry.items.map(id => ({ ...entry.example, variant: mode, id }));
  expect(reconcileEvidence(expected, rows).ok).toBe(true);
  for (const change of [{ version: 'v1' }, { inputDigest: 'd1' }, { requirement: 'R2' },
    { variant: 'other' }, { status: 'not-run' }]) {
    const mixed = rows.map(row => row.id === 'prompt' ? { ...row, ...change } : row);
    expect(reconcileEvidence(expected, mixed).ok).toBe(false);
  }
  expect(reconcileEvidence(expected, rows.slice(1)).ok).toBe(false);
  expect(gate).toContain('同版落盘与回读');
  expect(template).toContain('未授权时模板零写入');
});

test('FAST and Standard pin the same three semantic decisions without a fourth wait', () => {
  const policy = projection(gate, '{"gate211":').gate211;
  expect(policy).toEqual({
    ruleVersion: '2.1.1', modes: ['FAST', 'Standard'],
    decisions: { 'H-01': 'requirements', 'H-02': 'plan', 'H-03': 'human-acceptance' },
    beforeWork: ['H-01', 'H-02'], automatic: ['spec', 'task', 'verify', 'review'],
    grantsImplementation: false
  });
  for (const [key, meaning] of Object.entries(policy.decisions)) {
    expect(projectReview({ ruleVersion: policy.ruleVersion, gate: key }))
      .toEqual({ meaning, executionAuthorized: false });
  }
  expect(template.match(/^\| H-0\d \|/gm)).toEqual(['| H-01 |', '| H-02 |', '| H-03 |']);
  expect(template).toContain('H-03 不作为开工条件');
  for (const heading of ['工程现状表', '文件施工清单', '代码生成约束清单', '验收测试清单']) {
    expect(template).toContain(heading);
  }
});

test('projection uses the source version before routing by reason, never by number alone', () => {
  const input = projection(template, '{"gateRecovery":').gateRecovery.input;
  const sample = projection(template, '{"review211":').review211;
  expect(sample).toEqual({ ruleVersion: '2.1.1', legacy: '2.1.0',
    impact: { requirement: 'H-01', scope: 'H-01', criteria: 'H-01', route: 'H-02' } });
  for (const [kind, next] of Object.entries(sample.impact)) {
    const old = recover({ ...input, changes: [{ id: 'a', kind }] });
    expect(projectReview({ ruleVersion: sample.legacy, gate: old.review }).meaning)
      .toBe(kind === 'route' ? 'plan' : 'spec');
    expect(projectReview({ ruleVersion: sample.ruleVersion, gate: next }).meaning)
      .toBe(kind === 'route' ? 'plan' : 'requirements');
    expect(old.executionAuthorized).toBe(false);
  }
  expect(projectReview({ ruleVersion: 'unknown', gate: 'H-03' }).meaning).toBeNull();
  expect(gate).toContain('旧 H-03 绝不代表人工验收');
  expect(gate).toContain('缺实施权时零认领、零派发');
});

// Read the actual decision table. Gate numbers are scoped to the source rules.
test.each([
  ['2.0.0', 'H-02', 'spec', 'H-03', 'plan'],
  ['2.1.0', 'H-02', 'spec', 'H-03', 'plan'],
  ['2.1.1', 'H-01', 'requirements', 'H-02', 'plan']
])('B3 FAST %s maps one explicit reply in order, without implementation rights',
  (ruleVersion, first, meaning, last, result) => {
    const row = gate.split(/\r?\n/).find(line => line.startsWith('| ') && line.includes(ruleVersion)
      && line.includes('审批') && line.includes('→')) || '';
    expect(row.match(/H-0[123]/g)?.slice(0, 2)).toEqual([first, last]);
    if (ruleVersion === '2.1.1') expect(row).toMatch(/H-01.*自动规格检查.*回读.*H-02/);
    for (const [id, name] of [[first, meaning], [last, result]]) {
      expect(projectReview({ ruleVersion, gate: id })).toEqual({ meaning: name, executionAuthorized: false });
    }
  });

test('B3 FAST rejects partial or stale approval and failed auto-checks', () => {
  expect(gate).toMatch(/同一.{0,8}明确回复.*选择 FAST.*批准/);
  expect(gate).toMatch(/自动规格检查.*回读.*失败.*H-02 不生效.*零派发/);
  expect(gate).toMatch(/缺前置.*原话.*不.*补批/);
  expect(template).toMatch(/展示版本.*范围.*原话.*时间.*失效/);
});

// V-35 round 2: independent decisions may share one response, never a broader grant.
test('B3 FAST never requires a second reply for an explicitly covered behavior change', () => {
  const rule = gate.split(/\r?\n/).find(line =>
    /核权/.test(line) && /分次|另发|分开发送/.test(line)) || '';
  expect(rule).toMatch(/同版.*影响/);
  expect(rule).toMatch(/用户.*明确.*行为/);
  expect(rule).toMatch(/同一回复.*实施/);
  expect(rule).toMatch(/原话.*范围/);
  expect(rule).toMatch(/不重问|不重复确认/);
  expect(rule).toMatch(/未覆盖.*(停|阻塞)/);
});

test('V35 FAST records a reply once while retaining independent authorization and integrity', () => {
  const rules = [gate, template].join('\n').split(/\r?\n/);
  expect(rules.some(line => /原话|回执/.test(line) && /一次|不重复|单份|一份/.test(line)
    && /增量|追加|新增|只补|仅补|差异|只写/.test(line))).toBe(true);
  expect(gate).toMatch(/recoverLocal.*(全量|整文件)/);
  expect(gate).toMatch(/分别核权|独立核权/);
});

test('V35 FAST persists invalidation and open failures before waiting across interruptions', () => {
  const fast = gate.split('## FAST 同页审查')[1].split(/^## /m)[0];
  expect(fast).toMatch(/(目标|范围|需求).*(变化|变更|改变|调整).*(失效|撤销)/);
  expect(fast).toMatch(/验收(失败|未通过|不通过).*(开放|未关闭|保持打开)/);
  expect(fast).toMatch(/(已有|原|既有|当前)(单页|同页|页| FAST).*(立即|当轮|当场|即时|马上).*(写|登记|落盘|记录).*回读.*(再等|再等待|后等|才等|再向|再请)/);
  expect(fast).toMatch(/未确认.*(不写|不得写|禁止写)/);
  expect(fast).toMatch(/(不得|不能|不可|禁止|不等|不延|不推).*(下次|下一轮|后续|实施时)/);
  expect(fast).toMatch(/回读失败.*(停写|停止写|禁止.*写|不得.*写)/);
});

test('V35 incremental FAST registration requires a trusted preimage and atomic ownership', () => {
  const fast = gate.split('## FAST 同页审查')[1].split(/^## /m)[0];
  for (const condition of [/可信.*(前像|前缀|快照|写前)|已核.*前像/, /同版|同一版本/, /独占|排他|唯一写/, /原子/, /追加/,
    /(不再|不重复|不回传|不返回|免回传).*(前缀|旧正文|旧内容)|(旧前缀|旧正文).*不.*(回传|返回)/,
    /(整卷|整文件|全文件|全卷|全文|全量).{0,12}(摘要|哈希|散列)/,
    /(新增|追加|增量).{0,12}回读|回读.{0,12}(新增|追加|增量)/,
    /(缺|不足|不满足|不可用|不支持|否则).*(回源|全读|全量|全文)/,
    /不.*(降|绕过|放宽|跳过|减免).*门禁|门禁.*(保留|不变|不降)/]) expect(fast).toMatch(condition);
});

test('V35 a compact receipt depends on independently verifiable verbatim host evidence', () => {
  const fast = gate.split('## FAST 同页审查')[1].split(/^## /m)[0];
  const receipt = fast.split(/\r?\n/).find(line => /宿主/.test(line) && /事件号|事件编号|事件 ID/.test(line)) || '';
  for (const rule of [/逐条|逐项|每条/, /独立/, /核验|可核|可查证/, /同一回复|同次回复|同一条回复/,
    /决定/, /边界|范围/, /不.*(粘贴|重贴|复述|重复|重抄|再贴).*原话/,
    /(缺|无|未|不可).*(原文|原话).*(不得省|不能省|不可省|保留|留证|补证|补录|停)/]) expect(receipt).toMatch(rule);
});
