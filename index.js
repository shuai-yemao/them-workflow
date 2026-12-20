'use strict';

module.exports = {
  id: 'them-workflow',
  version: '2.1.4',
  skills: require('./skill-map.json').skills.map(skill => skill.id)
};
