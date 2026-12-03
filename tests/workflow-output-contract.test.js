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
