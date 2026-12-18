const fs = require('node:fs');
const path = require('node:path');

const file = path.resolve(
  __dirname,
  '..',
  'skills',
  'workflow-final-review',
  'SKILL.md',
);

describe('workflow final review contract', () => {
  test('requires final Verify before internal Final Review', () => {
    const text = fs.readFileSync(file, 'utf8');

    expect(text).toContain('Final Review 只保存内部结构化结果');
    expect(text).toContain('Verify 通过后');
    expect(text).toContain('Verify 发现偏差时必须回到 Spec');
    expect(text).toContain('不生成 Final Review Markdown');
    expect(text).toContain('workflow-acceptance-feedback');
  });
});

describe('independent acceptance evidence', () => {
  const skill = fs.readFileSync(file, 'utf8');
  const contract = fs.readFileSync(path.join(path.dirname(file), 'references', 'prompt-contract.md'), 'utf8');

  test('requires an independent reader and the entire approved FAST scope', () => {
    for (const text of [skill, contract]) {
      expect(text).toContain('不得自签');
      expect(text).toContain('FAST');
      expect(text).toContain('H-02');
      expect(text).toContain('H-03');
      expect(text).toContain('批准全文');
      expect(text).toContain('仿真通过不能关闭实物项');
    }
  });

  test('rejects transient overshoot despite identical endpoints and leaves hardware pending', () => {
    // Exercise the published synthetic fixture, not a MATLAB or board run.
    const match = contract.match(/```json\r?\n([\s\S]*?)\r?\n```/);
    expect(match).not.toBeNull();
    const sample = JSON.parse(match[1]);
    const accepts = trace => trace.length === sample.timeMs.length &&
      trace.every(x => Number.isFinite(x) && x <= sample.limitV);
    const discriminates = check => check(sample.normalV) && !check(sample.faultV);

    expect(discriminates(accepts)).toBe(true);
    expect(discriminates(trace => trace[trace.length - 1] <= sample.limitV)).toBe(false);
    expect(accepts([])).toBe(false);
    expect(sample.boardEvidence).toBeNull();
    expect(sample.expected).toEqual({normal: 'pass', fault: 'fail', board: 'pending'});
    expect(contract).toContain('判据无效');
  });
});
