'use strict';

// Contract tests for the instructions actually shipped. Real concurrency,
// device observations and wall-clock improvements need separate evidence.
const fs = require('node:fs');
const path = require('node:path');
const catalog = require('../skill-map.json').skills;

function read(name, relative = 'SKILL.md') {
  const entry = catalog.find(skill => skill.id === 'workflow-' + name);
  return fs.readFileSync(path.resolve(__dirname, '..', entry.sourcePath, relative), 'utf8')
    .replace(/\r\n/g, '\n');
}

const sources = {
  router: read('requirements-router'),
  challenge: read('requirements-challenge'),
  risk: read('requirements-router', 'references/spec-rigor-by-risk.md'),
  gate: read('review-gate'),
  tables: read('review-gate', 'references/implementation-plan-review-package.md'),
  plan: read('integration-plan'),
  breakdown: read('task-breakdown'),
  execution: read('task-execution'),
  review: read('final-review'),
  feedback: read('acceptance-feedback'),
};

// Each row ties a recognizable input condition to its required consequence.
// Keep the producer and consumer checks separate so a missing handoff is visible.
const checks = [
  ['E01', 'router', /用户明确要求 FAST.*禁止改走极小快路径/],
  ['E01', 'challenge', /修正时.*失效旧确认.*重新生成两份表述.*未回复.*不生成正式 Spec/],
  ['E01', 'plan', /FAST.*H-02.*H-03.*旧版本均不授权实施/],
  ['E01', 'breakdown', /FAST.*H-02.*H-03.*缺任一项即阻塞/],
  ['E01', 'execution', /FAST.*H-02.*H-03.*四表.*版本过期或证据不足即停止/],
  ['E01', 'feedback', /FAST 只更新原 FAST 页的反馈区.*不再新建文件/],
  ['E02', 'breakdown', /前置.*result_version.*可见.*ready.*不可见的结果不得释放下游/],
  ['E02', 'execution', /等待第一个结果前.*不同子 Agent.*真实 Agent ID 和起止时刻/],
  ['E02', 'execution', /先集成并确认下游可见，再释放依赖.*不等无关慢任务/],
  ['E02', 'execution', /无法确认停写.*暂停相关写入.*独立任务继续/],
  ['E02', 'execution', /未批准扩展不得占用核心资源/],
  ['E03', 'router', /接口改变.*仅标记受影响结果及其下游依赖链待复核/],
  ['E03', 'router', /detached HEAD.*result_version.*已改未测.*从测试继续.*等待人工/],
  ['E03', 'breakdown', /未确认停写.*不得.*重派.*过期回报隔离复核/],
  ['E04', 'execution', /核心接口.*重审后重派.*非必要扩展.*按 ID 转交/],
  ['E04', 'review', /仿真通过不能关闭实物项/],
  ['E04', 'feedback', /复验通过且取得适用的人工结论后才关闭.*失败则重新打开/],
  ['E04', 'router', /未关闭项.*来源需求 ID 与 feedback_id 去重/],
  ['E05', 'router', /普通读取不触发状态重写.*相同输入.*全文读取次数.*写入量.*耗时.*人工等待.*Token/],
  ['E05', 'execution', /串行预计耗时.*最长依赖路径.*无正收益证据则串行/],
  ['E06', 'gate', /保留四表.*四表缺项.*不放行/],
  ['E08', 'breakdown', /旧任务.*缺并行字段.*串行/],
  ['E08', 'execution', /旧任务.*parallel_group.*按原顺序串行/],
  ['E08', 'execution', /全部任务集成并通过后先执行最终 Verify.*workflow-final-review.*workflow-acceptance-feedback/],
  ['E08', 'review', /批准全文.*关联子规格.*FAST.*摘要.*不能替代/],
  ['E09', 'execution', /未知容量按单槽处置/],
  ['E09', 'execution', /确认停写并保存现场后才释放资源.*已取消不得记为通过/],
  ['E09', 'router', /个人信息不进入团队模板、项目文档或子任务上下文/],
  ['E09', 'execution', /禁止传递无关个人资料/],
  ['E10', 'risk', /公共 API.*full \+ human_review.*标准模式/],
  ['E10', 'risk', /共享 RTOS 资源.*full.*标准模式/],
  ['E10', 'risk', /沿用需求 ID.*仍有效的证据.*原 FAST 标为已转交/],
  ['E10', 'gate', /只批规格.*批准过期均不得启动任务/],
];

function violations(documents) {
  const errors = checks.filter(([, key, rule]) => !rule.test(documents[key]))
    .map(([id, key, rule]) => id + ':' + key + ':' + rule.source);
  const headings = [...documents.tables.matchAll(/^## ([1-4])\. (.+)$/gm)]
    .map(match => match[1] + match[2]);
  if (headings.join('/') !== '1工程现状表/2文件施工清单/3代码生成约束清单/4验收测试清单') {
    errors.push('E06:tables:ordered review sections');
  }
  return errors;
}

describe('WF2 source contracts from intake to feedback and resumption', () => {
  test('E07 maps every stage to the public plugin catalog', () => {
    expect(require('../index').skills).toEqual(catalog.map(entry => entry.id));
    expect(new Set(catalog.map(entry => entry.sourcePath)).size).toBe(8);
  });

  test('the published path has no missing handoffs', () => {
    expect(violations(sources)).toEqual([]);
  });

  // Mutate only in-memory copies of production instructions. Each change
  // must fail its own stage even when the rest of the workflow is intact.
  test.each([
    ['E01', 'execution', '版本过期或证据不足即停止', '仅凭旧版本即可开工'],
    ['E02', 'execution', '先集成并确认下游可见，再释放依赖', '收到回报立刻释放依赖'],
    ['E03', 'router', '从测试继续', '从头重复实施'],
    ['E04', 'feedback', '复验通过且取得适用的人工结论后才关闭', '完成修改即关闭'],
    ['E04', 'review', '仿真通过不能关闭实物项', '仿真通过即视为实物通过'],
    ['E05', 'router', '普通读取不触发状态重写', '普通读取都需重写状态'],
    ['E06', 'tables', '## 4. 验收测试清单', ''],
    ['E08', 'execution', '按原顺序串行', '直接并发'],
    ['E08', 'review', '批准全文', '上次摘要'],
    ['E09', 'execution', '已取消不得记为通过', '取消即通过'],
    ['E10', 'gate', '批准过期均不得启动任务', '默认为批准'],
  ])('%s rejects a broken %s contract: %s', (id, key, original, replacement) => {
    const changed = sources[key].replace(original, replacement);
    expect(changed).not.toBe(sources[key]);
    const errors = violations({...sources, [key]: changed});
    expect(errors).toHaveLength(1);
    expect(errors[0].startsWith(id + ':' + key + ':')).toBe(true);
  });
});

describe('review regression: scope and responsibility survive each handoff', () => {
  test.each(['requirements-router', 'requirements-challenge', 'review-gate', 'integration-plan', 'task-breakdown', 'task-execution'])('%s keeps independent work live', id => {
    expect(read(id)).toMatch(/仅暂停受影响.*独立任务继续/);
  });
  test('rechecks changed interfaces even at the same risk level', () => {
    expect(sources.execution).toContain('即使风险等级不变');
    expect(sources.risk).toContain('一般共享资源');
    expect(sources.router).toContain('delivery_mode: standard | FAST');
    expect(read('requirements-router', 'references/rcp-template.md')).toContain('delivery_mode');
  });
  test('carries experiment prerequisites through the approved task', () => {
    expect(sources.router).toContain('用户实验能力');
    expect(sources.breakdown).toMatch(/激励.*采集/);
    expect(sources.execution).toMatch(/耗时.*权限.*能力.*风险.*推荐/);
  });
  test('retains priority, ownership and live states through integration', () => {
    const template = read('task-breakdown', 'references/task-template.md');
    for (const doc of [sources.breakdown, template]) {
      for (const item of ['priority', 'waiting_human', 'stopping', 'cancelled', 'pending_integration']) {
        expect(doc).toContain(item);
      }
    }
    expect(sources.execution).toContain('仅主编排者串行执行');
    expect(sources.execution).toMatch(/P0.*核心目标.*P1.*安全.*回归/);
  });
});
