'use strict';

const path = require('node:path');
const fs = require('node:fs');
const { qualify } = require('../skills/workflow-task-execution/scripts/qualification');
const { recover } = require('../skills/workflow-task-execution/scripts/recovery');
const { assessLifecycle } = require('../skills/workflow-task-execution/scripts/lifecycle');

function projection(name) {
  const file = path.join(__dirname, '..', 'skills', 'workflow-requirements-' + name, 'SKILL.md');
  return fs.readFileSync(file, 'utf8').split(/\r?\n/)
    .filter(line => line.startsWith('{"wf21":1,')).map(line => JSON.parse(line))[0];
}

const router = projection('router') || { key: ['name', 'request'], ruleVersion: '2.1.0', phase: 'precheck' };
// Scoped Router runs must not consume an in-flight Challenge revision.
const readChallenge = () => projection('challenge') || { preserve: [] };
const baseline = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'skills',
  'workflow-task-execution', 'references', 'execution-policy.md'), 'utf8')
  .split('\x60\x60\x60json')[1].split('\x60\x60\x60')[0]);
const { project, task, binding } = baseline.input;

// Controlled old mistake: matching display name + request ID without project identity.


test('same display name and request in a different project cannot reuse a binding', () => {
  const fields = router.key;
  const previous = { name: 'demo', request: 'R1', project: 'one', root: '/one', version: '1' };
  for (const delta of [{ project: 'two' }, { root: '/two' }, { version: '2' }]) {
    const current = { ...previous, ...delta };
    expect(fields.every(key => previous[key] === current[key])).toBe(false);
  }
  const conflict = recover({
    source: { project: 'one', version: '1', digest: 'same', tasks: [] },
    project: 'two', target: router.ruleVersion, currentDigest: 'same'
  });
  expect(conflict).toMatchObject({ reason: 'project-mismatch', executionAuthorized: false });
  expect(router.onMismatch).toBe('isolate');
});

test('host consumes the frozen capability snapshot without acquiring authority', () => {
  expect(router).toMatchObject({
    stage: 'router', source: 'workflow-requirements-router', action: 'classify',
    ruleVersion: baseline.ruleVersion, grantsImplementation: false,
    key: ['project', 'root', 'request', 'version'],
    cold: ['rules', 'index', 'relevant-sections', 'missing-evidence'],
    hit: ['index', 'changes', 'open-feedback', 'permission-and-input'],
    modules: ['assessLifecycle', 'recover', 'qualify']
  });
  const snapshot = {
    ...binding, project: project.key, task: task.id, version: task.version,
    inputDigest: baseline.inputDigest, ruleVersion: router.ruleVersion, stage: router.stage,
    orchestrator: 'scheduler', cap: Object.fromEntries(binding.cap.map(key => [key, true])),
    host: {
      actor: binding.actor, role: 'implementer', permitted: true, active: true, current: true,
      specialist: null, standard: binding.standard, method: binding.method,
      verifier: binding.verifier, independent: true, writable: task.write_set, lock: binding.lock,
      required: ['test'], resources: {
        test: { state: 'available', evidence: binding.toolEvidence },
        network: { state: 'unavailable' }
      }, safety: 'verified'
    }
  };
  expect(qualify(snapshot)).toMatchObject({ mode: 'general', actionAuthorized: false });
  expect(qualify({ ...snapshot, actor: 'candidate' }).qualified).toBe(false);
  const missing = qualify({ ...snapshot, host: { ...snapshot.host, required: ['network'] } });
  expect(missing.gaps).toContain('tools');
  expect(router.offline).toEqual({ validLocal: 'continue', criticalMissing: 'challenge' });
  expect(readChallenge()).toMatchObject({
    stage: router.offline.criticalMissing, source: router.challenge, grantsImplementation: false,
    candidate: 'unbound', missing: 'affected-only', resolved: 'recheck'
  });
});

test('empty project is inspected without creating its own prerequisite', () => {
  const result = assessLifecycle({ project, task, state: 'empty', actor: binding.actor,
    canInspect: true, phase: router.phase });
  expect(result).toMatchObject({ status: 'precheck', create: [] });
  expect(result.required).toEqual(['build', 'test', 'signed']);
});

test('mapping invalidation reaches dependents but excludes unrelated work', () => {
  const source = { project: project.key, version: project.version, digest: project.sourceDigest,
    tasks: [task, { id: 'D2', dependsOn: [task.id] }, { id: 'D3' }] };
  const args = { project: project.key, source, currentDigest: source.digest, target: router.ruleVersion };
  const cold = recover(args);
  expect(cold.status).toBe('preview');
  const hit = recover({ ...args, applied: [cold.key] });
  expect(hit).toMatchObject({ status: 'inherit', additions: [], executionAuthorized: false });
  const result = recover({ ...args, changes: [{ id: task.id, kind: 'mapping' }] });
  expect(result.affected).toEqual(['D1', 'D2']);
  expect(result.actions.D3).toBe('inherit');
  expect(readChallenge().preserve).toEqual(['source', 'version', 'gaps', 'affected', 'recovery']);
});

function requirementsFile(relative) {
  return fs.readFileSync(path.join(__dirname, '../skills/workflow-requirements-' + relative), 'utf8');
}

test('2.1.1 alignment keeps a shared, bounded decision ledger across resume', () => {
  const source = requirementsFile('router/SKILL.md');
  const rows = [...source.matchAll(/^\| (微小|FAST|普通|复杂)[^|]*\| (\d+) 题 \|$/gm)];
  expect(rows.map(m => [m[1], Number(m[2])])).toEqual([
    ['微小', 1], ['FAST', 3], ['普通', 5], ['复杂', 8]
  ]);
  expect(source).toContain('无关键缺口可零追问');
  expect(source).toContain('不得自动扩大');
  expect(source).toContain('到限先总结');
  expect(source).toContain('首行');
  expect(source).not.toContain('重新评估上限');
  const template = requirementsFile('router/references/rcp-template.md');
  for (const field of ['hard_limit', 'asked_count', 'question_ids', 'approved_extra', 'rule_version']) {
    expect(template).toContain(field);
  }
});

test('B2 RCP binds one revision to scoped evidence, counterexamples and measured costs', () => {
  const rows = requirementsFile('router/references/rcp-template.md').split(/\r?\n/);
  const required = {
    '决定': ['Router 唯一记账', 'Challenge 只读', 'request_id'],
    '同源输出': ['requirements_revision', '反例', '非目标', '失效原因', '验收引用'],
    '证据判定': ['confirmed', 'inferred', 'unverified', 'user-confirmed', '停止推荐和复用'],
    '检索成本': ['请求数', '耗时', '命中', '尝试', '停止依据', '不可判'],
    '模板复用': ['脱敏', '去重', '明确授权', '回读', '不授予执行权'],
    '范围分类': ['P0/P1/P2', '核心目标', '必要保障', '可选优化', '扩展需求', '不阻塞', '不得自动'],
  };
  for (const [name, fields] of Object.entries(required)) {
    const matches = rows.filter(line => line.startsWith('| ' + name + ' |'));
    expect(matches).toHaveLength(1);
    for (const field of fields) expect(matches[0]).toContain(field);
  }
});

test('B2 Router separates local reuse, outbound checks and escalation from authorization', () => {
  const source = requirementsFile('router/SKILL.md');
  const route = source.match(/#### 按需取证与复用\r?\n([\s\S]*?)\r?\n#### /)?.[1] || '';
  const levels = route.split(/^- L[0-3] /m).slice(1);
  expect(levels).toHaveLength(4);
  expect(levels[0]).toContain('零外查');
  expect(levels[0]).toMatch(/历史.*专业 Skill.*已授权个人库/);
  expect(levels[1]).toContain('官方');
  expect(levels[2]).toMatch(/GitHub.*独立工程案例/);
  expect(levels[2]).toMatch(/Issue.*PR.*Discussions/);
  expect(levels[3]).toMatch(/论文.*反例/);
  for (const token of ['rcp-template.md', '实际出站', '原始日志', '不得执行', '单一采集者',
    '检索成本', '停止复用', '缺证', '不得放行']) expect(route).toContain(token);
  expect(source).toMatch(/团队提示词.*去重.*确认.*回读.*过期/);
});

test('2.1.1 handoff uses the verified source and does not authorize scope expansion', () => {
  const source = requirementsFile('router/SKILL.md');
  expect(source).toContain('recoverLocal');
  expect(source).toContain('最小包');
  expect(source).toContain('重复发送重复计数');
  const confirm = requirementsFile('challenge/SKILL.md');
  expect(confirm).toContain('同版专业提示词');
  expect(confirm).toContain('首行');
  expect(confirm).toContain('不占题数');
  for (const file of [source, confirm, requirementsFile('router/references/rcp-template.md')]) {
    for (const marker of ['H-01 需求确认', 'H-02 方案审批', 'H-03 人工验收']) {
      expect(file).toContain(marker);
    }
  }
});

// Check the operator-facing decision table. Actual host routing is measured in V-29.
test.each([
  [/风险未明|风险不明/, /暂停.*写入/, /启用 FAST/],
  [/显式 Standard|明确选择 Standard/, /保留|保持|尊重/, /推荐 FAST/],
  [/风险下降|范围收敛/, /推荐 FAST.*(重新|再次).*选择/, /自动启用/],
  [/风险升级|FAST 升级/, /停写.*Standard/, /继续施工/]
])('B3 route decision %s has a safe transition', (condition, expected, forbidden) => {
  const risk = requirementsFile('router/references/spec-rigor-by-risk.md');
  const actions = risk.split(/\r?\n/).filter(line => line.startsWith('|'))
    .map(line => line.split('|')).filter(row => condition.test(row[1])).map(row => row[2]);
  expect(actions).toHaveLength(1);
  expect(actions[0]).toMatch(expected);
  expect(actions[0]).not.toMatch(forbidden);
});

test('B3 route rechecks evidence before writes without duplicating unchanged decisions', () => {
  const source = requirementsFile('router/SKILL.md');
  expect(source).toMatch(/新需求.*开放反馈.*补证.*范围.*选择.*风险.*实施前/);
  expect(source).toMatch(/输入摘要.*(复用|不重写).*不重复/);
  const risk = requirementsFile('router/references/spec-rigor-by-risk.md');
  expect(risk).toMatch(/显式 FAST 不走极小/);
  expect(risk).toMatch(/单层.*低耦合.*回退.*单任务/);
  expect(risk).toMatch(/versioned.*full/);
  expect(risk).not.toContain('执行同页双审批');
});

test('V35 unchanged routing limits rereads and user-facing output', () => {
  const rules = requirementsFile('router/SKILL.md').split(/\r?\n/);
  expect(rules.some(line => /不变|未变|无变化|命中|复用/.test(line)
    && /不重读|不重复读|不遍读|不扫描|不重扫|不重复扫|不重复加载|不再读|只读变化/.test(line))).toBe(true);
  expect(rules.some(line => /路由/.test(line) && /简报|只报|仅报|按需展示|不重复展示|不展开|只展示|仅展示|只输出|仅输出/.test(line))).toBe(true);
});

describe('B4 T02 RCP knowledge contract', () => {
  const rcp = require('node:fs').readFileSync(require('node:path').resolve(
    __dirname, '../skills/workflow-requirements-router/references/rcp-template.md'
  ), 'utf8');
  const lines = rcp.split(/\r?\n/);
  const hasRule = (...terms) => lines.some(line => terms.every(term => term.test(line)));

  test('versioned interface documents all four operations and their results', () => {
    expect(rcp).toMatch(/schemaVersion/);
    for (const [op, result] of [
      [/\bparse\b/, /分片|shard/i],
      [/\bupdate\b/, /变更集|变化集|changeSet/i],
      [/\bquery\b/, /定位|命中|hits/i],
      [/\bverify\b/, /判定|复核|verdict/i],
    ]) expect(hasRule(op, result)).toBe(true);
  });

  test.each([
    ['missing version', /缺.{0,8}版本|版本.{0,5}缺|缺.{0,8}schemaVersion|schemaVersion.{0,5}缺/, /拒绝|deny|reject|invalid/i],
    ['wrong domain', /错域|跨域|域.{0,8}(不符|不匹配|错误|越界)/, /拒绝|deny|reject/i],
    ['expired permission', /失效|撤权|撤销|过期/, /拒绝|deny|reject/i],
    ['fully authorized reference', /全权|完整授权|授权完整|全授权/, /可引用|通过|允许|verified|allow/i],
  ])('%s has an explicit disposition', (_, condition, disposition) => {
    expect(hasRule(condition, disposition)).toBe(true);
  });

  test('denial conceals metadata and references cannot confer authority', () => {
    expect(hasRule(/拒绝|deny/i, /标题/, /数量|计数/, /路径/, /不|禁止|隐藏|无/)).toBe(true);
    expect(hasRule(/引用|知识/, /项目实测|工程事实|项目事实/, /授权|审批/, /不|禁止|无权/)).toBe(true);
    expect(rcp).toMatch(/部分覆盖|部分不可读|partial/i);
    expect(rcp).toMatch(/降级|degraded/i);
  });
});

test.each([
  ['no trigger', /证据.{0,12}(?:充分|够用).{0,40}不(?:读|打开|查).{0,16}(?:索引|图谱)/, /缺口.{0,35}指定.{0,25}反证/],
  ['permission first', /先.{0,15}授权.{0,25}(?:再|后).{0,10}枚举/, /离线.{0,40}稀疏.{0,40}(?:缺|未覆盖)/],
  ['fallback', /模块.{0,35}(?:不可|未知|缺失).{0,40}(?:回退|降级|原文)/, /预算不足.{0,50}(?:部分|停止|缺口)/],
])('B4 L0 routing: %s', (_, ...rules) => {
  const source = fs.readFileSync(path.join(__dirname, '../skills/workflow-requirements-router/SKILL.md'), 'utf8');
  for (const rule of rules) expect(source).toMatch(rule);
  expect(source).not.toMatch(/(?:未命中|缺件)即自动(?:联网|外查|重置预算)/);
});
