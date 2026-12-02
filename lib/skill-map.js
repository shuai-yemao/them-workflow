'use strict';

const map = require('../skill-map.json');
const byId = new Map(map.skills.map(skill => [skill.id, skill]));

function resolveSkillId(id) {
  if (byId.has(id)) return id;
  const target = map.aliases?.[id];
  return target && byId.has(target) ? target : null;
}

module.exports = { pluginSkills: map.skills, resolveSkillId };
