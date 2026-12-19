'use strict';

const profiles = new Map([
  ['c#', ['build', 'test']],
  ['python', ['run', 'test']],
  ['data', ['format', 'units', 'run', 'independentFormula', 'invalidData']],
  ['document', ['inputs', 'links', 'content']],
  ['matlab', ['license', 'run', 'numeric']],
  ['simulink', ['license', 'compile', 'solver', 'sampling', 'signals']],
  ['mixed', ['layers', 'interfaces', 'integration']]
]);

function requirementsFor(type) {
  const profile = typeof type === 'string' && profiles.get(type.trim().toLowerCase());
  return profile ? [...profile, 'signed'] : [];
}

function known(value) {
  return typeof value === 'string' && value.trim() !== '' && value !== 'unknown';
}

function localEntry(path) {
  return known(path) && !/[:\x00]/.test(path)
    && path.split(/[\\/]/).every(part => part && part !== '.' && part !== '..');
}

// One resolved entry per observation. A creation intent never grants write access.
// The host supplies current digests, canonical scope, verified rights and fresh checks.
function assessLifecycle(input = {}) {
  const { project, task, state, actor, phase = 'precheck', checkpoint } = input;
  const entry = project?.entry;
  const path = entry?.path;
  const required = requirementsFor(project?.type);
  const result = (status, error = 'none', recovery = 'none', create = []) =>
    ({ status, error, recovery, path, create, required });
  const pause = (error, recovery) => result('pause', error, recovery);

  if (input.canInspect !== true || !localEntry(path) || !required.length
      || !['empty', 'unborn', 'partial', 'existing'].includes(state)
      || !['precheck', 'create', 'verify'].includes(phase)
      || ![project.key, project.root, project.version, project.sourceDigest, task?.id, actor].every(known)
      || task.project !== project.key || !known(entry.owner)) {
    return pause('incomplete', 'inspect');
  }

  const expected = entry.expected ?? project.checkpoint?.expected;
  const missing = entry.actual === null;
  const owned = entry.owner === task.id && Array.isArray(task.write_set)
    && task.write_set.includes(path) && Array.isArray(project.scope) && project.scope.includes(path);
  if (!known(expected) || (!missing && !known(entry.actual))) return pause('unknown', 'inspect');
  if (!missing && entry.actual !== expected) return pause('conflict', 'verify-owner');
  if (missing && (!owned || state === 'existing')) return pause('missing-entry', 'inspect');

  // A resume record, unlike the project's initial plan, must bind the whole snapshot.
  if (checkpoint !== undefined) {
    if (!checkpoint || checkpoint.project !== project.key || checkpoint.root !== project.root
        || checkpoint.version !== project.version || checkpoint.sourceDigest !== project.sourceDigest
        || checkpoint.path !== path || checkpoint.creator !== actor || checkpoint.expected !== expected
        || !owned || !Array.isArray(checkpoint.completed)
        || (missing && checkpoint.completed.includes('create'))) {
      return pause('stale', 'reconcile');
    }
  }
  if (phase === 'precheck') return result('precheck');
  if (input.toolReady !== true) return pause('unavailable', 'restore-tool');
  if (phase === 'verify') {
    if (missing || !required.every(key => input.checks?.[key] === true)) {
      return pause('unverified', 'verify-entry');
    }
    return result('accepted');
  }
  if (!missing) return result(checkpoint ? 'resume' : 'verify');
  if (!known(project.approvalRef) || input.canWrite !== true) return pause('permission', 'obtain-grant');
  return result(state === 'partial' ? 'create-missing' : 'create', 'none', 'none', [path]);
}

module.exports = { assessLifecycle, requirementsFor };
