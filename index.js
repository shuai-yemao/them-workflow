'use strict';

module.exports = {
  id: 'them-workflow',
  version: '2.1.1',
  skills: require('./skill-map.json').skills.map(skill => skill.id)
};
