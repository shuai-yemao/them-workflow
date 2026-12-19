'use strict';

// Order expresses review precedence. Actions describe a diff, never a grant.
const priorities = ['await-stop', 'pause', 'H-02', 'H-03', 'reopen', 'keep-closed',
  'rebind', 'reverify', 'fill-fields', 'skip', 'inherit'];
const effects = new Map([
  ['counterevidence', 'reopen'], ['fields', 'fill-fields'], ['verification', 'reverify'],
  ['mapping', 'rebind'], ['route', 'H-03'], ['criteria', 'H-02'], ['scope', 'H-02'],
  ['requirement', 'H-02']
]);

function baseline(task) {
  if (task.lock || ['in_progress', 'stopping', 'claimed'].includes(task.state)) return 'await-stop';
  if (task.state === 'closed') return 'keep-closed';
  if (['pass', 'done', 'completed'].includes(task.state)) {
    return task.evidenceValid === true ? 'skip' : 'reverify';
  }
  return 'inherit';
}

function affectedTasks(tasks, changes) {
  const followers = new Map(tasks.map(task => [task.id, []]));
  if (followers.size !== tasks.length) return null;
  for (const task of tasks) {
    const deps = task.dependsOn ?? [];
    if (!Array.isArray(deps)) return null;
    for (const dep of deps) {
      if (!followers.has(dep)) return null;
      followers.get(dep).push(task.id);
    }
  }

  const affected = new Map();
  for (const change of changes) {
    if (!followers.has(change?.id)) return null;
    const effect = effects.get(change.kind) || 'pause';
    const queue = new Set([change.id]);
    for (const id of queue) {
      const action = id === change.id || ['H-02', 'H-03', 'pause'].includes(effect)
        ? effect : 'reverify';
      if (!affected.has(id)) affected.set(id, new Set());
      affected.get(id).add(action);
      for (const follower of followers.get(id)) queue.add(follower);
    }
  }
  return affected;
}

// Plain JSON snapshots only. The host checks source identity again before any
// atomic publication. Only a committed key belongs in the next applied list.
function recover({
  source, project, target, transform = 'upgrade', currentDigest, identity, applied = [], changes = [],
  failure, checkpoint = null, indexDamaged = false, capabilityVerified = false
} = {}) {
  const result = {
    executionAuthorized: false, capability: 'unverified', additions: [], affected: [],
    status: 'pause', review: null, checkpoint: null, actions: {}, requiredActions: {}
  };
  const pause = reason => ({ ...result, reason });
  if (!source) return pause('source-missing');
  if (!project || project !== source.project) return pause('project-mismatch');
  if (!source.digest || currentDigest !== source.digest) return pause('source-changed');
  const tasks = source.tasks;
  if (![project, source.version, source.digest, target, transform].every(
    value => typeof value === 'string' && value.trim()
  ) || !Array.isArray(tasks) || !tasks.every(task => typeof task?.id === 'string' && task.id)
    || !Array.isArray(applied) || !Array.isArray(changes)) return pause('invalid-input');

  result.key = JSON.stringify([identity ?? project, source.digest, target, transform]);
  result.checkpoint = structuredClone(checkpoint);
  result.record = structuredClone(source);
  if (failure) return pause(failure);
  if (indexDamaged) return { ...result, status: 'rebuild' };

  const impact = affectedTasks(tasks, changes);
  if (!impact) return pause('invalid-impact');
  result.affected = tasks.filter(task => impact.has(task.id)).map(task => task.id);
  // Preserve every obligation in priority order, even when the next action
  // must be to wait for an existing owner or to return for approval.
  result.requiredActions = Object.fromEntries(tasks.map(task => {
    const pending = new Set(impact.get(task.id));
    const current = baseline(task);
    if (current === 'await-stop' || current === 'reverify' ||
        (current === 'keep-closed' && !pending.has('reopen')) || !pending.size) {
      pending.add(current);
    }
    return [task.id, priorities.filter(action => pending.has(action))];
  }));
  result.actions = Object.fromEntries(tasks.map(task => [task.id, result.requiredActions[task.id][0]]));
  const kinds = new Set(changes.map(change => change.kind));
  result.review = ['criteria', 'scope', 'requirement'].some(kind => kinds.has(kind))
    ? 'H-02' : kinds.has('route') ? 'H-03' : null;
  if ([...impact.values()].some(actions => actions.has('pause'))) return pause('unknown-compatibility');
  if (result.review) return { ...result, status: result.review };
  if (capabilityVerified === true && !kinds.has('mapping')) result.capability = 'verified';
  if (impact.size) {
    result.status = kinds.has('counterevidence') ? 'reopen' : 'supplement';
  } else if (applied.includes(result.key)) {
    result.status = 'inherit';
  } else {
    result.status = 'preview';
    result.additions.push(result.key);
  }
  return result;
}

// Binding comes from the host's independent registry, never the imported snapshot.
function recoverLocal(options, workspace, binding) {
  const fs = require('node:fs');
  const path = require('node:path');
  const hash = data => require('node:crypto').createHash('sha256').update(data).digest('hex');
  const stop = reason => ({ ...recover(), reason });
  try {
    const source = options.source;
    if (!binding || typeof binding.id !== 'string' || !binding.id.trim() ||
        !path.isAbsolute(workspace) || !path.isAbsolute(binding.root) ||
        fs.realpathSync(workspace) !== fs.realpathSync(binding.root) ||
        hash(JSON.stringify(source)) !== binding.recordHash) return stop('project-mismatch');
    const dir = path.join(fs.realpathSync(workspace), '.ai', 'spec-workflow-docs');
    const files = Object.entries(source.files || {});
    if (!files.length || fs.realpathSync(dir) !== dir) return stop('source-missing');
    for (const [name, digest] of files) {
      if (!/^[^\\/:]+\.md$/i.test(name)) return stop('invalid-input');
      const file = path.join(dir, name);
      if (!fs.lstatSync(file).isFile() || hash(fs.readFileSync(file)) !== digest) {
        return stop('source-changed');
      }
    }
    return recover({ ...options, identity: binding.id });
  } catch {
    return stop('source-unavailable');
  }
}

module.exports = { recover, recoverLocal };
