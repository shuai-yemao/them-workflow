'use strict';

// Input is a host-verified snapshot, never a user-supplied capability claim.
// The host resolves real paths, credentials, observation expiry and revocations.
// This projection cannot acquire a lock, grant an action or dispatch a task.
const text = value => typeof value === 'string' && value.trim() !== '' &&
  !/^(unknown|pending|unverified|none)$/i.test(value.trim());
function versioned(value) {
  if (typeof value !== 'string') return false;
  const parts = value.split('@');
  return parts.length === 2 && parts.every(text);
}
const covers = (paths, scope) => Array.isArray(paths) && paths.length > 0 &&
  new Set(paths).size === paths.length && Array.isArray(scope) &&
  paths.every(file => text(file) && scope.includes(file));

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

function qualify(snapshot) {
  const s = snapshot || {};
  const h = s.host || {};
  const mode = boundMode(s, h);
  const checks = {
    identityAndPermission: [s.project, s.task, s.version, s.operation, s.inputDigest,
      s.ruleVersion, s.stage, s.actor, s.orchestrator].every(text) &&
      s.actor !== s.orchestrator && h.actor === s.actor && h.role === 'implementer' &&
      h.active === true && h.permitted === true && h.current === true,
    method: mode !== 'blocked' && versioned(s.method) && h.method === s.method,
    tools: Array.isArray(h.required) && h.required.length > 0 &&
      h.required.every(key => text(key) && hasResource(h.resources?.[key], s.operation)),
    standard: versioned(s.standard) && h.standard === s.standard,
    verification: text(s.verifier) && s.verifier !== s.actor && s.verifier === h.verifier &&
      h.independent === true && text(s.verification),
    ownership: text(s.lock) && s.lock === h.lock && covers(s.write_set, h.writable),
    rollback: h.safety === 'verified' && text(s.risk) && text(s.rollback)
  };
  const gaps = Object.keys(checks).filter(key => s.cap?.[key] !== true || !checks[key]);
  const qualified = gaps.length === 0;
  return {
    mode: qualified ? mode : 'blocked',
    qualified,
    gaps,
    recovery: gaps.map(key => recovery[key]),
    actionAuthorized: matchesGrant(s),
    awaitingReturn: qualified && (mode === 'MANUAL' || mode === 'HYBRID'),
    owner_skill: qualified && mode === 'professional' ? s.owner_skill : null
  };
}

module.exports = { qualify };
