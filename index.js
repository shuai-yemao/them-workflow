'use strict';

module.exports = {
  id: 'them-workflow',
  version: '2.1.3',
  skills: require('./skill-map.json').skills.map(skill => skill.id)
};
