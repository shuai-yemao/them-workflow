'use strict';

// Input is a host-verified snapshot, never a user-supplied capability claim.
// The host resolves real paths, credentials, observation expiry and revocations.
// This projection cannot acquire a lock, grant an action or dispatch a task.
const text = value => typeof value === 'string' && value.length > 0 && value === value.trim() &&
  !/[\x00-\x1f\x7f]/.test(value) &&
  !/^(unknown|pending|unverified|none|null|undefined|n\/a|tbd)$/i.test(value);
function versioned(value) {
  if (typeof value !== 'string') return false;
  const parts = value.split('@');
  return parts.length === 2 && parts.every(text);
}
// Array.every skips holes. Check each own slot before comparing identities or scopes.
function textList(list) {
  if (!Array.isArray(list) || !list.length) return false;
  for (let i = 0; i < list.length; i++) {
    if (!Object.hasOwn(list, i) || !text(list[i])) return false;
  }
  return true;
}

const covers = (paths, scope) => textList(paths) && textList(scope) &&
  new Set(paths).size === paths.length && paths.every(file => scope.includes(file));

function hasResource(resource, operation) {
  if (resource?.state === 'available') return text(resource.evidence);
  const alternate = resource?.equivalent;
  return resource?.state === 'unavailable' && alternate?.verified === true &&
    alternate.operation === operation && text(alternate.evidence);
}

function boundMode(s, host) {
  if (s.mode === 'MANUAL' || s.mode === 'HYBRID') {
    const handoff = s.handoff;
    if (!handoff || handoff.operator !== host.operator || handoff.operator === s.verifier ||
        !['operator', 'input', 'step', 'expected', 'stop', 'return', 'resume']
          .every(key => text(handoff[key]))) return 'blocked';
    return s.mode;
  }
  // Legacy records without a mode can only resolve a canonical specialty.
  if (![undefined, 'professional', 'general'].includes(s.mode)) return 'blocked';
  const skill = host.specialist;
  if (skill === null && s.mode === 'general' && s.owner_skill == null) return 'general';
  if (skill?.canonical === true && text(skill.id) && text(skill.version) &&
      text(skill.evidence) && skill.id === s.owner_skill &&
      skill.version === s.skillVersion) return 'professional';
  return 'blocked';
}

function matchesGrant(s) {
  const grant = s.grant;
  return grant?.active === true && text(grant.source) &&
    ['project', 'task', 'version', 'operation', 'actor', 'inputDigest']
      .every(key => text(s[key]) && grant[key] === s[key]) &&
    covers(s.write_set, grant.scope);
}

const recovery = {
  identityAndPermission: 'bind-current-permitted-actor',
  method: 'verify-method-and-mode',
  tools: 'reprobe-required-resources',
  standard: 'align-versioned-standard',
  verification: 'provide-independent-replay',
  ownership: 'confirm-exclusive-scope',
  rollback: 'verify-safety-and-recovery'
};

// Canonical real roots, links and filesystem aliases must already be resolved
// by the host. Ambiguity blocks parallelism rather than proving disjointness.
function resource(file, sensitive) {
  if (!text(file) || /[\x00-\x1f]/.test(file)) return null;
  const path = file.replace(/\\/g, '/').normalize('NFC');
  if (path.startsWith('//')) return null;
  const root = path.match(/^(?:[a-z]:\/|\/)/i)?.[0] || '';
  const parts = path.slice(root.length).split('/').filter(p => p && p !== '.');
  if (!parts.length || parts.some(p => /[. ]$|[:*?"<>|]/.test(p))) return null;
  const key = root + parts.join('/');
  return { absolute: Boolean(root), key: sensitive ? key : key.toLowerCase() };
}

function scopesOverlap(left, right, options = {}) {
  if (options.leftTask != null && options.leftTask === options.rightTask) return true;
  if (![left, right].every(list => Array.isArray(list) && list.length)) return true;
  const resolve = file => resource(file, options.caseSensitive === true);
  const a = Array.from(left, resolve);
  const b = Array.from(right, resolve);
  return a.some(x => b.some(y => !x || !y || x.absolute !== y.absolute ||
    x.key === y.key || x.key.startsWith(y.key + '/') || y.key.startsWith(x.key + '/')));
}

// A host checks freshness and supplies versioned environment and input digests.
// Returned labels describe reusable facts only, never permission or ownership.
function evidenceReuse(previous, current) {
  if (previous?.valid !== true || !text(previous.source) || current?.ruleVersion !== '2.1.1') return [];
  const layers = [
    ['environment', ['ruleVersion', 'environment']],
    ['project', ['project', 'inputs']],
    ['actor', ['actor', 'method', 'standard', 'scope']]
  ];
  const reusable = [];
  for (const [layer, keys] of layers) {
    if (!keys.every(k => text(current[k]) && current[k] === previous[k])) break;
    reusable.push(layer);
  }
  return reusable;
}

function currentClaim(s, host) {
  const c = host.claim;
  return c?.active === true && Number.isSafeInteger(s.attempt) && s.attempt > 0 &&
    c.attempt === s.attempt && ['actor', 'project', 'task', 'version', 'operation', 'inputDigest', 'lock']
      .every(k => text(c[k]) && c[k] === s[k]) &&
    covers(s.write_set, c.scope) && covers(c.scope, s.write_set);
}

function evaluate(snapshot, preview) {
  const s = snapshot || {};
  const h = s.host || {};
  const mode = boundMode(s, h);
  const modern = s.ruleVersion === '2.1.1';
  const supported = modern || (!preview && s.ruleVersion === '2.1.0');
  const scope = covers(s.write_set, h.writable) &&
    (!modern || s.write_set.every(file => resource(file, h.caseSensitive === true)));
  const checks = {
    identityAndPermission: supported && [s.project, s.task, s.version, s.operation, s.inputDigest,
      s.ruleVersion, s.stage, s.actor, s.orchestrator].every(text) &&
      s.actor !== s.orchestrator && h.actor === s.actor && h.role === 'implementer' &&
      h.active === true && h.permitted === true && h.current === true,
    method: mode !== 'blocked' && versioned(s.method) && h.method === s.method,
    tools: textList(h.required) &&
      h.required.every(key => hasResource(h.resources?.[key], s.operation)),
    standard: versioned(s.standard) && h.standard === s.standard,
    verification: text(s.verifier) && s.verifier !== s.actor && s.verifier === h.verifier &&
      h.independent === true && text(s.verification),
    ownership: scope && (preview || (text(s.lock) && s.lock === h.lock &&
      (!modern || currentClaim(s, h)))),
    rollback: h.safety === 'verified' && text(s.risk) && text(s.rollback)
  };
  const gaps = Object.keys(checks).filter(key =>
    !checks[key] || (!(preview && key === 'ownership') && s.cap?.[key] !== true));
  const qualified = gaps.length === 0;
  return {
    mode: qualified ? mode : 'blocked',
    qualified: !preview && qualified,
    gaps,
    recovery: gaps.map(key => recovery[key]),
    actionAuthorized: !preview && supported && matchesGrant(s),
    awaitingReturn: !preview && qualified && (mode === 'MANUAL' || mode === 'HYBRID'),
    owner_skill: qualified && mode === 'professional' ? s.owner_skill : null
  };
}

function qualify(snapshot) {
  return evaluate(snapshot, false);
}

function prequalify(snapshot) {
  const result = evaluate(snapshot, true);
  return { ...result, candidate: result.gaps.length === 0 };
}

module.exports = { qualify, prequalify, scopesOverlap, evidenceReuse };
