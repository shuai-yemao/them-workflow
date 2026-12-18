const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');

function readSkill(name) {
  return fs.readFileSync(
    path.join(ROOT, 'skills', name, 'SKILL.md'),
    'utf8',
  );
}

describe('workflow execution contract', () => {
  test('separates task implementation/testing from final Verify', () => {
    const integration = readSkill('workflow-integration-plan');
    const breakdown = readSkill('workflow-task-breakdown');
    const execution = readSkill('workflow-task-execution');

    expect(integration).toContain('所有 Task 完成并通过各自测试后统一执行最终 Verify');
    expect(breakdown).toContain('Task 级测试只证明当前任务的局部完成条件，不等同最终验收');
    expect(execution).toContain('实现当前 Task');
    expect(execution).toContain('测试当前 Task');
    expect(execution).toContain('发现偏差必须回到 Spec');
    expect(execution).toContain('cross-plugin-capability-index.md');
    expect(execution).toContain('workflow-acceptance-feedback');
    expect(execution).toContain('本地精准暂存与提交');
  });
});

describe('parallel eligibility at task handoff', () => {
  const breakdown = readSkill('workflow-task-breakdown');
  const template = fs.readFileSync(path.join(ROOT, 'skills/workflow-task-breakdown/references/task-template.md'), 'utf8');
  const solid = fs.readFileSync(path.join(ROOT, 'skills/workflow-review-gate/references/solid-code-gate.md'), 'utf8');

  test('keeps one canonical task record for dispatch and recovery', () => {
    for (const key of ['task_id', 'depends_on', 'parallel_group', 'read_set', 'write_set',
      'exclusive_resources', 'owner', 'base_sha', 'workspace', 'isolation', 'result_version']) {
      expect(breakdown.split('\n').some(line => line.startsWith(key + ':'))).toBe(true);
      expect(template.split('\n').some(line => line.startsWith('| ' + key + ' |'))).toBe(true);
    }
  });

  test('preserves serial fallback and blocks unavailable predecessors', () => {
    expect(breakdown).toMatch(/旧任务.*串行/);
    expect(breakdown).toMatch(/前置.*通过.*可见.*ready/);
    expect(breakdown).toMatch(/A、B.*并行候选.*C.*不得派发/);
    expect(breakdown).toContain('detached HEAD');
    expect(breakdown).not.toContain('内部一次只修改一个任务');
  });

  test('limits each writer without serializing the entire orchestrator', () => {
    for (const rule of [solid, breakdown]) {
      expect(rule).toContain('每个执行者同时只主写一个任务');
      expect(rule).toContain('每个任务同时只有一个主写者');
      expect(rule).toContain('主编排者可并行派发');
    }
    expect(solid).not.toContain('每次只执行一个任务');
    expect(solid).toMatch(/先补.*测试.*再实现/);
  });
});

// Check the shipped instructions, not a second scheduler embedded in the test.
describe('dispatch contract', () => {
  const text = readSkill('workflow-task-execution');
  test('the coordinator can dispatch again before unrelated work ends', () => {
    expect(text).not.toMatch(/也只能选择其中一个|每次内部仍只处理一个任务|不得同时处理其他任务|当前任务不是依赖图中最早/);
    expect(text).toMatch(/在等待第一个结果前[，。].*不同子 Agent/);
    expect(text).toContain('立即重算就绪集');
    expect(text).toMatch(/result_version.*可见/);
    expect(text).toMatch(/旧任务.*串行/);
  });
  test('fallback, failure and cancellation never create a spare writer', () => {
    for (const phrase of ['未知容量按单槽', '无正收益证据则串行', 'exclusive_resources',
      '失败只阻断依赖链', '确认停写并保存现场后才释放资源', '已取消不得记为通过']) {
      expect(text).toContain(phrase);
    }
  });
});
describe('handoff and core priority', () => {
  const execution = readSkill('workflow-task-execution');
  test('requires a verified transfer before a writer resumes', () => {
    expect(execution).toMatch(/先停止原写入并核实差异.*waiting_human/);
    expect(execution).toContain('确认交还后才恢复 AI 写入');
    expect(execution).toContain('工况不同或波形不足均保持待验');
  });
  test('separates defects, changed requirements and ideas', () => {
    expect(execution).toMatch(/实现缺陷先复现.*核心接口.*候选 ID/);
    expect(execution).toContain('未批准扩展不得占用核心资源');
    expect(execution).toContain('启动状态未知');
    expect(execution).toContain('不得重复派发');
    expect(execution).toMatch(/FAST.*H-02.*H-03/);
  });
});
