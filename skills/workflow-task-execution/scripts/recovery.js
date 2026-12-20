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
  if (['paused', 'blocked', 'waiting_human'].includes(task.state)) return 'pause';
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
    if (!Array.isArray(deps) || new Set(deps).size !== deps.length) return null;
    for (const dep of deps) {
      if (!followers.has(dep)) return null;
      followers.get(dep).push(task.id);
    }
  }

  // Validate the whole graph before inheriting even an unaffected task.
  const degree = new Map(tasks.map(task => [task.id, task.dependsOn?.length ?? 0]));
  const ready = tasks.filter(task => !degree.get(task.id)).map(task => task.id);
  for (const id of ready) {
    for (const child of followers.get(id)) {
      degree.set(child, degree.get(child) - 1);
      if (!degree.get(child)) ready.push(child);
    }
  }
  if (ready.length !== tasks.length) return null;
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
    if (current === 'await-stop' || current === 'pause' || current === 'reverify' ||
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

const nonempty = value => typeof value === 'string' && value.trim().length > 0;

// The host supplies an independently authenticated preimage and verifies the
// receipt origin. Only a successful registry CAS can commit the returned key.
function classifyAppend({ identity, trusted, canRegister, before, after, priorDigest,
  taskIds, applied = [] } = {}) {
  const stop = reason => ({ status: 'pause', reason, executionAuthorized: false });
  if (!nonempty(identity) || trusted !== true || canRegister !== true) return stop('binding');
  const bytes = value => Buffer.isBuffer(value) || typeof value === 'string';
  if (!bytes(before) || !bytes(after) || !Array.isArray(taskIds) ||
      !Array.isArray(applied)) return stop('invalid-input');
  const old = Buffer.from(before), next = Buffer.from(after);
  const hash = data => require('node:crypto').createHash('sha256').update(data).digest('hex');
  if (!old.length || hash(old) !== priorDigest || !next.subarray(0, old.length).equals(old) ||
      old.at(-1) !== 10 || next.length <= old.length || next.at(-1) !== 10) return stop('preimage');
  const tail = next.subarray(old.length);
  const text = tail.toString('utf8');
  if (!Buffer.from(text).equals(tail)) return stop('encoding');
  const seen = new Set();
  for (const line of text.slice(0, -1).split('\n')) {
    let row;
    try { row = JSON.parse(line); } catch { return stop('noncanonical'); }
    const { task, attempt, result, evidence } = row || {};
    const key = JSON.stringify([task, attempt]);
    // Exact serialization rejects unknown and duplicate keys, free text and
    // incomplete lines. A changed approval must never be an execution append.
    if (!nonempty(task) || !taskIds.includes(task) || !Number.isSafeInteger(attempt) || attempt < 1 ||
        !['pass', 'fail', 'blocked'].includes(result) || !nonempty(evidence) ||
        !/^[a-f0-9]{64}$/.test(evidence) || seen.has(key) ||
        JSON.stringify({ kind: 'execution', task, attempt, result, evidence }) !== line) {
      return stop('invalid-receipt');
    }
    seen.add(key);
  }
  const digest = hash(next);
  const key = JSON.stringify([identity, priorDigest, digest]);
  return { key, digest, executionAuthorized: false, status: applied.includes(key) ? 'inherit' : 'register' };
}

// Classify only. The host must check object/version, original decision and prerequisites.
function projectReview({ ruleVersion, gate } = {}) {
  const legacy = ['2.0.0', '2.1.0'].includes(ruleVersion);
  const meanings = legacy ? [null, 'spec', 'plan'] : ruleVersion === '2.1.1'
    ? ['requirements', 'plan', 'human-acceptance'] : [];
  const index = ['H-01', 'H-02', 'H-03'].indexOf(gate);
  return { meaning: meanings[index] ?? null, executionAuthorized: false };
}

// Frozen expectations and observed evidence must come from different sources.
function reconcileEvidence(expected, actual) {
  const result = { missing: [], duplicate: [], unknown: [], failed: [], skipped: [], stale: [], invalid: [] };
  const wanted = new Map(), seen = new Set();
  function key(row, side, index) {
    const fields = [row?.requirement, row?.id, row?.variant, row?.version, row?.inputDigest];
    if (fields.every(nonempty)) return JSON.stringify(fields.slice(0, 3));
    result.invalid.push({ side, index });
    return null;
  }
  if (!Array.isArray(expected) || !expected.length || !Array.isArray(actual)) {
    result.invalid.push('invalid-manifest');
    return { ...result, ok: false };
  }
  // entries() visits sparse slots as undefined, so absent evidence fails closed.
  for (const [i, row] of expected.entries()) {
    const id = key(row, 'expected', i);
    if (!id) continue;
    if (wanted.has(id)) result.duplicate.push(id);
    wanted.set(id, row);
  }
  for (const [i, row] of actual.entries()) {
    const id = key(row, 'actual', i);
    if (!id) continue;
    if (seen.has(id)) result.duplicate.push(id);
    seen.add(id);
    const match = wanted.get(id);
    if (!match) result.unknown.push(id);
    else if (match.version !== row.version || match.inputDigest !== row.inputDigest) result.stale.push(id);
    if (['skip', 'skipped', 'not-run'].includes(row.status)) result.skipped.push(id);
    else if (row.status !== 'pass') result.failed.push(id);
  }
  for (const id of wanted.keys()) if (!seen.has(id)) result.missing.push(id);
  return { ...result, ok: Object.values(result).every(rows => rows.length === 0) };
}

module.exports = { recover, recoverLocal, classifyAppend, projectReview, reconcileEvidence };
