'use strict';

const fs = require('fs');
const path = require('path');
const root = path.resolve(__dirname, '..');

function read(relativePath) {
  return fs.readFileSync(path.join(root, relativePath), 'utf8');
}

describe('Workflow Skill input and handoff contract', () => {
  test('retains the requirements, review, planning and execution handoffs in package Skills', () => {
    const handoff = [
      ['skills/workflow-requirements-router/SKILL.md', /workflow-requirements-challenge/],
      ['skills/workflow-requirements-challenge/SKILL.md', /workflow-review-gate/],
      ['skills/workflow-review-gate/SKILL.md', /\.ai\/spec-workflow-docs\/SPEC-/],
      ['skills/workflow-integration-plan/SKILL.md', /plan\.md/],
      ['skills/workflow-task-breakdown/SKILL.md', /task\.md/],
      ['skills/workflow-task-execution/SKILL.md', /SPEC-YYYYMMDD-/],
      ['skills/workflow-final-review/SKILL.md', /workflow-acceptance-feedback/],
      ['skills/workflow-acceptance-feedback/SKILL.md', /acceptance-feedback\.md/]
    ];
    for (const [file, pattern] of handoff) expect(read(file)).toMatch(pattern);
  });
});
