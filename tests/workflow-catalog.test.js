const { pluginSkills, resolveSkillId } = require('../lib/skill-map');
const expected = [
  'workflow-requirements-router','workflow-claude-layering',
  'workflow-requirements-challenge','workflow-review-gate','workflow-integration-plan',
  'workflow-task-breakdown','workflow-task-execution','workflow-final-review',
  'embed-ai-tool','embedded-change-report','embedded-project-intake','mrd-to-prd',
  'embedded-llm-guardrails','embedded-production-test-tool','market-mrd-analyst','your-skill-name'
];

describe('Workflow local Skill map', () => {
  test('registers only the 16 Workflow-owned Skills from package-local paths', () => {
    expect(pluginSkills.map(skill => skill.id)).toEqual(expected);
    expect(pluginSkills.every(skill => skill.sourcePath.startsWith('skills/'))).toBe(true);
    expect(pluginSkills).not.toEqual(expect.arrayContaining([expect.objectContaining({ id: 'workflow-document-context' })]));
    expect(pluginSkills).not.toEqual(expect.arrayContaining([expect.objectContaining({ id: 'embedded-team-sync' })]));
  });

  test('resolves the local legacy alias without a root catalog', () => {
    expect(resolveSkillId('workflow-router')).toBe('workflow-requirements-router');
    expect(resolveSkillId('workflow-document-context')).toBeNull();
    expect(resolveSkillId('mrd-to-prd')).toBe('mrd-to-prd');
  });
});
