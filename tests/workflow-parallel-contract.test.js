'use strict';

const fs = require('node:fs');
const path = require('node:path');
const text = fs.readFileSync(path.join(__dirname, '../skills/workflow-task-execution/SKILL.md'), 'utf8');

describe('worktree dispatch instructions', () => {
  test('isolates only conflicting writers and never creates task branches', () => {
    expect(text).toContain('git worktree add --detach');
    expect(text).not.toMatch(/git worktree add -(?:b|B)\b/);
    expect(text).toContain('路径和资源可安全共用');
    expect(text).toMatch(/目录不可用.*串行或阻塞/);
    expect(text).toContain('所需输入缺失时不得开工');
  });
  test('checks actual delivery before integration and cleanup', () => {
    for (const part of ['git diff --binary', '未跟踪新增文件', 'git apply --check',
      '目标漂移', '核实主分支及分支清单未变化', '取得回收许可']) {
      expect(text).toContain(part);
    }
    expect(text).not.toMatch(/git worktree remove (?:-f|--force)/);
  });
});
