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

const current = '2.1.1';

function requirementsFor(type, ruleVersion, adapter) {
  if (ruleVersion !== undefined && ruleVersion !== '2.1.0' && ruleVersion !== current) return [];
  if (typeof type === 'string' && type.trim().toLowerCase() === 'embedded') {
    return ruleVersion === current && adapter?.version === current && resolved(adapter.target)
      ? ['targetBuild', 'signed'] : [];
  }
  const profile = typeof type === 'string' && profiles.get(type.trim().toLowerCase());
  return profile ? [...profile, 'signed'] : [];
}

function known(value) {
  return typeof value === 'string' && value.trim() !== '' && value !== 'unknown';
}

// Keep the 2.1.0 projection stable while rejecting unresolved evidence in 2.1.1.
function resolved(value) {
  return known(value) && !/^(pending|unknown|unverified|none)$/i.test(value.trim());
}

function localEntry(path) {
  return known(path) && !/[:\x00]/.test(path)
    && path.split(/[\\/]/).every(part => part && part !== '.' && part !== '..');
}

// Text is already rendered by the authorized provider. Never run templates or read files.
function templateDigest(template) {
  if (!resolved(template?.version) || template.encoding !== 'utf8' ||
      !['LF', 'CRLF'].includes(template.eol) || typeof template.text !== 'string') return null;
  const bytes = template.text.replace(/\r\n?|\n/g, template.eol === 'LF' ? '\n' : '\r\n');
  return require('node:crypto').createHash('sha256').update(bytes, 'utf8').digest('hex');
}

// The host verifies the actual target/toolchain evidence before passing this observation.
function matchesBuild(project, receipt) {
  return receipt?.exitCode === 0 && resolved(receipt.evidence) &&
    receipt.target === project.adapter.target && receipt.sourceDigest === project.sourceDigest &&
    receipt.path === project.entry.path && receipt.actual === project.entry.actual;
}

// One resolved entry per observation. A creation intent never grants write access.
// The host supplies current digests, canonical scope, verified rights and fresh checks.
function assessLifecycle(input = {}) {
  const { project, task, state, actor, phase = 'precheck', checkpoint } = input;
  const entry = project?.entry;
  const path = entry?.path;
  const required = requirementsFor(project?.type, input.ruleVersion, project?.adapter);
  const modern = input.ruleVersion === current;
  const valid = modern ? resolved : known;
  let expected;
  const result = (status, error = 'none', recovery = 'none', create = []) =>
    ({ status, error, recovery, path, create, required, ...(modern && valid(expected) ? { expected } : {}) });
  const pause = (error, recovery) => result('pause', error, recovery);

  if (input.canInspect !== true || !localEntry(path) || !valid(path) || !required.length
      || !['empty', 'unborn', 'partial', 'existing'].includes(state)
      || !['precheck', 'create', 'verify'].includes(phase)
      || ![project.key, project.root, project.version, project.sourceDigest, task?.id, actor].every(valid)
      || task.project !== project.key || !valid(entry.owner)) {
    return pause('incomplete', 'inspect');
  }

  expected = entry.expected ?? project.checkpoint?.expected;
  if (modern && entry.template !== undefined) {
    const digest = templateDigest(entry.template);
    if (!digest || (expected !== undefined && digest !== expected)) {
      return pause('template-mismatch', 'inspect');
    }
    // A later create/verify must present the expectation frozen at precheck.
    if (phase !== 'precheck' && !valid(expected)) return pause('unknown', 'inspect');
    expected = digest;
  }
  const missing = entry.actual === null;
  const owned = entry.owner === task.id && Array.isArray(task.write_set)
    && task.write_set.includes(path) && Array.isArray(project.scope) && project.scope.includes(path);
  if (!valid(expected) || (!missing && !valid(entry.actual))) return pause('unknown', 'inspect');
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
    if (modern && (!valid(input.verifier) || input.verifier.trim() === actor.trim() ||
        (required.includes('targetBuild') && !matchesBuild(project, input.buildReceipt)))) {
      return pause('unverified', 'verify-entry');
    }
    if (missing || !required.every(key => input.checks?.[key] === true)) {
      return pause('unverified', 'verify-entry');
    }
    return result('accepted');
  }
  if (!missing) return result(checkpoint ? 'resume' : 'verify');
  if (!valid(project.approvalRef) || input.canWrite !== true) return pause('permission', 'obtain-grant');
  return result(state === 'partial' ? 'create-missing' : 'create', 'none', 'none', [path]);
}

module.exports = { assessLifecycle, requirementsFor };
