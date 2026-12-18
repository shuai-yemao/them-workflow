const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');

function readSkill(name) {
  return fs.readFileSync(
    path.join(ROOT, 'skills', name, 'SKILL.md'),
    'utf8',
  );
}

describe('workflow output contract', () => {
  test('keeps RCP internal and exposes only formal user documents', () => {
    const router = readSkill('workflow-requirements-router');
    const challenge = readSkill('workflow-requirements-challenge');
    const gate = readSkill('workflow-review-gate');
    const feedback = readSkill('workflow-acceptance-feedback');

    expect(router).toContain('RCP 是内部结构化状态');
    expect(router).toContain('用户审查从带快速摘要的 Spec 开始，交付链结束时另有验收反馈文档');
    expect(challenge).toContain('只更新内部 RCP 状态');
    expect(gate).toContain('Review-Package 是内部结构化审查状态');
    expect(gate).toContain('不生成用户项目中的 Review-Package Markdown');
    expect(feedback).toContain('## 用户手工测验步骤');
    expect(feedback).toContain('用户测试结果回传');

  });
});

describe('cross-session ownership and recovery contracts', () => {
  const router = readSkill('workflow-requirements-router');
  const breakdown = readSkill('workflow-task-breakdown');

  test('two chats observing the same version cannot both claim one task', () => {
    expect(breakdown).toContain('唯一写入权');
    expect(breakdown).toMatch(/取得.*复核.*版本/);
    expect(breakdown).toContain('至多一个会话');
    expect(breakdown).toContain('未确认停写');
    expect(router).toContain('不继承旧授权');
    expect(router).toMatch(/worktree.*丢失.*暂停/);
  });

  test('limits reloads and invalidation to affected evidence', () => {
    expect(router).toContain('普通读取不触发状态重写');
    expect(router).toContain('未持久化内容标为未知');
    expect(router).toContain('已改未测');
    expect(router).toContain('依赖链');
    expect(router).toContain('独立终审仍须全文');
  });

  test('keeps FAST in its approved document and standard tasks in their own file', () => {
    expect(breakdown).toContain('FAST 同页');
    expect(breakdown).toContain('不另建 TASK-');
    expect(breakdown).toContain('H-02');
    expect(breakdown).toContain('H-03');
    expect(breakdown).toContain('TASK-YYYYMMDD-<short-name>.md');
  });
});
describe('feedback continuity', () => {
  const router = readSkill('workflow-requirements-router');
  const feedback = readSkill('workflow-acceptance-feedback');
  test('imports feedback once and keeps a verified baseline separate from new goals', () => {
    expect(router).toMatch(/feedback_id 去重/);
    expect(router).toMatch(/Task 形成前.*递增对应版本/);
    expect(router).toContain('原基线缺陷回到修复任务');
    expect(feedback).toContain('失败则重新打开');
    expect(feedback).toContain('复验通过且取得适用的人工结论后才关闭');
    expect(feedback).toMatch(/FAST 只更新原 FAST 页/);
    expect(feedback).not.toContain('已有验收不满足时更新当前 Spec 版本');
  });
});
