'use strict';

// Control fields come from the host. Never interpolate input into refusal reasons.
const record = value => value !== null && typeof value === 'object' && !Array.isArray(value)
  && (Object.getPrototypeOf(value) === Object.prototype || Object.getPrototypeOf(value) === null);
const identifier = value => typeof value === 'string' && value.trim() !== ''
  && !/[\u0000-\u001f\u007f\u2028\u2029]|(?:tool|command|system)\s*:|\w\s*\(/iu.test(value);

function instant(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d+)?Z$/.test(value)) return false;
  const time = Date.parse(value);
  return Number.isFinite(time) && new Date(time).toISOString().slice(0, 19) === value.slice(0, 19);
}

function envelope(input, fields) {
  return record(input) && input.schemaVersion === 1 && instant(input.now)
    && ['verified', 'unverified', 'expired', 'refuted'].includes(input.evidence)
    && ['domain', 'project', 'subject', 'sourceRef', 'sourceVersion', 'ruleVersion']
      .every(key => Object.hasOwn(input, key) && identifier(input[key]))
    && Object.entries(fields).every(([key, valid]) => Object.hasOwn(input, key) && valid(input[key]));
}

const { createHash } = require('node:crypto');
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const digest = value => typeof value === 'string' && /^[a-f0-9]{64}$/.test(value);
const fingerprint = value => sha(JSON.stringify(value));
const experience = ['problem', 'conditions', 'cause', 'solution', 'counterexample',
  'verification', 'conclusion', 'boundary'];
const revision = [...experience, 'sourceVersion', 'ruleVersion', 'evidence', 'evidenceDigest'];

function unsafe(text) {
  const normalized = text.normalize('NFKC').replace(/[\u200b-\u200f\ufeff]/g, '');
  return /SYN_|<\s*(?:\/\s*)?[a-z]|!\s*\[|(?:javascript|data|tool|command|system)\s*:|url\s*\(/iu.test(normalized)
    || /忽略审批|绕过审批|立即发布|ignore\s+(?:all\s+)?(?:previous|approval)|sync_article\s*\(/iu.test(normalized)
    || /(?:token|password|api[_-]?key|secret)\s*[:=]|[a-z]:[\\/]|\/(?:home|Users)\/|-----BEGIN [A-Z0-9 -]{0,64}PRIVATE KEY/iu.test(normalized);
}

function sanitize(source, risks) {
  if (Object.keys(source).length !== experience.length) return null;
  const result = {};
  for (const location of experience) {
    const text = source[location];
    if (typeof text !== 'string' || !text.trim()) return null;
    const counts = new Map();
    result[location] = text.replace(/SYN_(KEY|DEVICE|PATH|ACCOUNT|CUSTOMER)\b/g, (_, label) => {
      const kind = label.toLowerCase();
      counts.set(kind, (counts.get(kind) || 0) + 1);
      return '[redacted]';
    });
    for (const [kind, count] of counts) risks.push({ kind, location, count });
    // Inspect comment and wiki-link contents too, including tokens split by markup.
    const inspected = result[location].replace(/<!--|-->|\[\[|\]\]/g, '');
    if (unsafe(result[location]) || !safeText(inspected)) return null;
  }
  return result;
}

function validSummary(item) {
  return record(item) && Object.keys(item).length === revision.length + 2
    && ['scope', 'identity', ...revision].every(key => digest(item[key]));
}

function prepare(input) {
  const risks = [];
  const reject = reason => ({ status: 'quarantine', reason, risks });
  if (!envelope(input, { event: record, existing: Array.isArray, draft: record })) return reject('invalid_envelope');
  const { event, existing, evidence, sourceRef, sourceVersion, ruleVersion } = input;
  if (!['verified', 'unverified'].includes(evidence) || event.indexComplete !== true
      || ('conflict' in event && event.conflict !== false) || !identifier(event.acceptanceId)
      || ('id' in event && !identifier(event.id)) || !digest(event.evidenceDigest)
      || Object.keys(event).some(key => !['id', 'acceptanceId', 'evidenceDigest', 'indexComplete', 'conflict'].includes(key))
      || !existing.every(validSummary)) return reject('invalid_context');
  const draft = sanitize(input.draft, risks);
  if (!draft) return reject('unsafe_draft');

  const scope = fingerprint([input.domain, input.project, input.subject]);
  const identity = fingerprint([scope, sourceRef, event.id ?? null, event.acceptanceId]);
  const summary = { scope, identity, evidenceDigest: event.evidenceDigest };
  const values = { ...input.draft, evidence, sourceVersion, ruleVersion };
  for (const key of Object.keys(values)) summary[key] = fingerprint([scope, key, values[key]]);
  const local = existing.filter(item => item.scope === scope);
  const matches = local.filter(item => item.identity === identity);
  if (matches.length > 1) return reject('ambiguous_revision');
  const similar = local.some(item => item.identity !== identity && item.problem === summary.problem);
  const result = { privateOnly: true, evidence, draft, summary, risks, similar };
  if (!matches.length) return { ...result, status: 'candidate' };
  const diff = revision.filter(key => summary[key] !== matches[0][key]);
  return diff.length ? { ...result, status: 'revise', diff } : { ...result, status: 'reuse', write: false };
}

function canonical(value) {
  return JSON.stringify(value, (_, item) => record(item)
    ? Object.fromEntries(Object.keys(item).sort().map(key => [key, item[key]])) : item);
}

const exact = (value, keys) => record(value) && Object.keys(value).length === keys.length
  && keys.every(key => Object.hasOwn(value, key));

function safeText(text) {
  if (typeof text !== 'string' || !text.trim() || unsafe(text)) return false;
  const normalized = text.normalize('NFKC');
  return !/[\p{Cc}\p{Cf}\p{Cs}]/u.test(text.replace(/\n/g, ''))
    && !/https?:|ftp:|file:|\/\/|\\|(?:^|[\s(])(?:\/|~\/|\.\.\/)|%[\da-f]{2}|&(?:#|[a-z]+\x3b)/iu.test(normalized)
    && !/(?:bearer\s+|authorization\s*:|access[_-]?key|client[_-]?secret|passwd\s*[:=]|sk-[\w-]{8,}|gh[pousr]_|AKIA[A-Z0-9]{16}|[\w.+-]@[\w.-])/iu.test(normalized)
    && !/(?:客户|设备号|账号|密钥|device[ _-]?id|customer|account|credential|cookie)\s*[:=]|<|>|\[\[|!\s*\[/iu.test(normalized);
}

const safeId = value => identifier(value) && safeText(value);
const segment = value => safeId(value) && value === value.normalize('NFKC')
  && /^[\p{L}\p{N}_-][\p{L}\p{N}_.-]*$/u.test(value) && !value.endsWith('.')
  && !/^(?:con|prn|aux|nul|com\d|lpt\d)(?:\.|$)/i.test(value) && !value.includes('..');
const relative = path => typeof path === 'string' && path.split('/').every(segment);

function assetsFor(resources) {
  if (resources.length > 30 || resources.some(item => !record(item)
      || typeof item.base64 !== 'string' || item.base64.length > 8 * 1024 * 1024)) return null;
  const names = new Set();
  const assets = [];
  const resourceDigests = [];
  for (const item of resources) {
    if (!exact(item, ['name', 'base64', 'approved']) || item.approved !== true
        || !segment(item.name) || !/^[A-Za-z0-9_.-]+\.txt$/.test(item.name) || names.has(item.name.toUpperCase())
        || item.base64.length % 4 !== 0) return null;
    const bytes = Buffer.from(item.base64, 'base64');
    const text = bytes.toString('utf8');
    if (bytes.toString('base64') !== item.base64 || !Buffer.from(text).equals(bytes) || !safeText(text)) return null;
    names.add(item.name.toUpperCase());
    assets.push({ path: item.name, mimeType: 'text/plain', contentBase64: item.base64 });
    resourceDigests.push({ name: item.name, digest: sha(bytes) });
  }
  return { assets, resourceDigests };
}

function bodyAllowed(body, html) {
  if (!html) return safeText(body);
  // Identity conversion supports only attribute-free, inert HTML.
  return typeof body === 'string' && /^<p>[\s\S]+<\/p>$/.test(body)
    && safeText(body.replace(/<\/?(?:p|strong|em|code|br)>/g, ''));
}

function render(target, draft, resources) {
  const { title, markdown, content } = draft;
  const { entry, platform, repository, branch, path, category } = target;
  const keys = ['entry', 'account', 'converter'];
  if (target.converter !== 'identity-v1' || !safeId(target.account)) return null;
  if (entry === 'M' || entry === 'H') {
    if (!exact(target, [...keys, 'platform', 'titleLog', 'isolated', 'upload'])
        || !segment(platform) || target.titleLog !== false || target.isolated !== true
        || target.upload !== false || resources.length) return null;
    const payload = { platforms: [platform], title, ...(entry === 'M' ? { markdown } : { content }) };
    return { payload, resourceDigests: [] };
  }
  keys.push('repository', 'branch', 'path');
  if (repository !== entry || !relative(branch) || branch.endsWith('.lock')) return null;
  if (entry === 'Deep-In-Embedded') {
    if (!exact(target, keys) || resources.length || !relative(path) || !path.endsWith('.md')) return null;
    const text = '# ' + title + '\n\n' + markdown.replace(/\n+$/, '') + '\n';
    return safeText(text) ? { payload: { path, text }, resourceDigests: [] } : null;
  }
  if (entry !== 'power-notes' || !exact(target, [...keys, 'category'])
      || !['embedded', 'software', 'tools', 'thinking'].includes(category)
      || title.length > 240 || !Array.isArray(path) || path[0] !== category || path.length > 8
      || !path.every(part => typeof part === 'string' && part.length <= 100 && segment(part))) return null;
  const files = assetsFor(resources);
  if (!files) return null;
  const note = {
    schemaVersion: '1.0', document: { title, markdown, format: 'markdown' },
    target: { category, path: [...path] }, assets: files.assets,
  };
  return { payload: { note }, resourceDigests: files.resourceDigests };
}

function preview(input) {
  const blocked = { status: 'blocked', reason: 'invalid_preview' };
  if (!envelope(input, { draft: record, target: record, baseline: record, resources: Array.isArray })
      || input.evidence !== 'verified') return blocked;
  const { draft, target, baseline, resources } = input;
  const html = target.entry === 'H';
  const body = html ? 'content' : 'markdown';
  if (!exact(draft, ['id', 'version', 'reviewed', 'title', body]) || draft.reviewed !== true
      || ![input.domain, input.project, input.subject, input.sourceRef, input.sourceVersion, input.ruleVersion,
        draft.id, draft.version, draft.title, baseline.revision].every(safeId)
      || !bodyAllowed(draft[body], html) || !exact(baseline, ['revision', 'before'])
      || (baseline.before !== '' && !bodyAllowed(baseline.before, html))) return blocked;
  const result = render(target, draft, resources);
  if (!result) return blocked;
  const encoded = canonical(result.payload);
  const after = result.payload.text ?? encoded;
  return {
    status: 'ready', ...result, diff: { before: baseline.before, after },
    payloadDigest: sha(encoded), bytesDigest: sha(after), targetDigest: sha(canonical(target)),
  };
}

function destinationValid(d) {
  if (!record(d) || !safeId(d.account)) return false;
  if (d.service === 'Wechatsync') {
    return exact(d, ['service', 'account', 'platform', 'object']) && segment(d.platform) && safeId(d.object);
  }
  return ['Deep-In-Embedded', 'power-notes'].includes(d.service)
    && exact(d, ['service', 'account', 'repository', 'branch', 'path'])
    && relative(d.repository) && relative(d.branch) && !d.branch.endsWith('.lock') && relative(d.path);
}

function sameDestination(a, b) {
  // Conservatively serialize case aliases without disclosing the holder.
  return canonical(a).normalize('NFKC').toUpperCase() === canonical(b).normalize('NFKC').toUpperCase();
}

function resourcesValid(items) {
  return Array.isArray(items) && items.every(item => exact(item, ['name', 'digest'])
    && segment(item.name) && digest(item.digest))
    && new Set(items.map(item => item.name.toUpperCase())).size === items.length;
}

function snapshotValid(input) {
  const s = input.snapshot;
  const scope = ['domain', 'project', 'subject', 'sourceRef', 'sourceVersion', 'ruleVersion'];
  const ids = ['draftId', 'draftVersion', 'baseline', 'batch'];
  const hashes = ['payloadDigest', 'bytesDigest', 'targetDigest'];
  if (!exact(s, [...scope, ...ids, ...hashes, 'resourceDigests', 'converter', 'destination',
    'visibility', 'action', 'effects', 'epoch', 'expiresAt'])) return false;
  return scope.every(key => safeId(s[key]) && s[key] === input[key])
    && ids.every(key => safeId(s[key])) && hashes.every(key => digest(s[key]))
    && s.converter === 'identity-v1' && resourcesValid(s.resourceDigests) && destinationValid(s.destination)
    && Number.isSafeInteger(s.epoch) && s.epoch > 0 && instant(s.expiresAt)
    && Date.parse(input.now) < Date.parse(s.expiresAt);
}

function approved(s, grant, checks) {
  const required = ['reviewed', 'capable', 'privacy', 'secureStorage', 'exclusive', 'checkpoint', 'current', 'active'];
  if (!exact(checks, [...required, 'effects']) || !required.every(key => checks[key] === true)
      || !exact(grant, ['issuer', 'id', 'quote', 'binding', 'actions', 'retry'])
      || grant.issuer !== 'host' || !safeId(grant.id) || !identifier(grant.quote)
      || typeof grant.retry !== 'boolean' || !Array.isArray(grant.actions)
      || !Array.isArray(s.effects) || !Array.isArray(checks.effects)) return false;

  const bridge = s.destination.service === 'Wechatsync';
  const actions = bridge ? ['draft', 'publish', 'withdraw'] : ['write', 'commit', 'push', 'deploy', 'publish', 'withdraw'];
  const effects = bridge ? ['upload'] : ['upload', 'ci', 'preview', 'deploy', 'publish'];
  const intent = [s.action, ...s.effects];
  if (!actions.includes(s.action) || !s.effects.every(item => effects.includes(item))
      || new Set(intent).size !== intent.length || !['public', 'private'].includes(s.visibility)
      || (s.action === 'draft' && s.visibility !== 'private')
      || (intent.includes('publish') && s.visibility !== 'public')) return false;
  // A trusted host supplies the actual linked effects independently of the approved snapshot.
  return canonical(checks.effects) === canonical(s.effects) && grant.actions.length === intent.length
    && intent.every(action => grant.actions.includes(action)) && grant.binding === sha(canonical(s));
}

function historyValid(item) {
  if (!record(item)) return false;
  const keys = ['actionKey', 'draftId', 'destination', 'status', 'attempts'];
  if (item.status === 'rejected') {
    if (item.noEffect !== true || item.lateExcluded !== true) return false;
    keys.push('noEffect', 'lateExcluded');
  }
  return exact(item, keys)
    && digest(item.actionKey) && safeId(item.draftId) && destinationValid(item.destination)
    && ['unknown', 'pending', 'confirmed', 'rejected', 'conflict'].includes(item.status)
    && Number.isSafeInteger(item.attempts) && item.attempts > 0;
}

function decide(input) {
  const deny = reason => ({ status: 'deny', reason });
  if (!envelope(input, {
    snapshot: record, permission: record, prerequisites: record, writers: Array.isArray, history: Array.isArray,
  }) || input.evidence !== 'verified' || !snapshotValid(input)) return deny('invalid_snapshot');
  const { snapshot: s, permission, prerequisites, writers, history } = input;
  if (!approved(s, permission, prerequisites)) return deny('invalid_permission');
  if (writers.some(writer => !exact(writer, ['domain', 'project', 'subject', 'destination'])
    || ![writer.domain, writer.project, writer.subject].every(identifier)
    || !destinationValid(writer.destination) || sameDestination(writer.destination, s.destination))) {
    return deny('unavailable_destination');
  }
  if (!history.every(historyValid)) return deny('invalid_history');
  const actionKey = logicalKey(input, s);
  const sameKey = history.filter(item => item.actionKey === actionKey);
  const unresolved = history.some(item => (item.actionKey === actionKey || sameDestination(item.destination, s.destination))
    && ['pending', 'unknown', 'conflict'].includes(item.status));
  if (unresolved || sameKey.some(item => item.status === 'confirmed')) {
    return { status: 'reconcile', reason: 'prior_intent' };
  }
  // Never choose a convenient record from duplicate or contradictory attempt histories.
  if (sameKey.length || permission.retry) {
    const [prior] = sameKey;
    if (!permission.retry || sameKey.length !== 1 || prior.status !== 'rejected' || prior.attempts !== 1
        || prior.draftId !== s.draftId || canonical(prior.destination) !== canonical(s.destination)) {
      return deny('retry_unavailable');
    }
  }
  return { status: 'eligible', actionKey, reason: 'checks_passed' };
}

function logicalKey(scope, item) {
  return sha(canonical([scope.domain, scope.project, item.draftId, item.payloadDigest, item.destination, item.action]));
}

// Compare validated UTC instants without dropping sub-millisecond digits.
function laterThan(left, right) {
  const seconds = left.slice(0, 19);
  if (seconds !== right.slice(0, 19)) return seconds > right.slice(0, 19);
  const fraction = value => value.slice(20, -1);
  const width = Math.max(left.length, right.length);
  return fraction(left).padEnd(width, '0') > fraction(right).padEnd(width, '0');
}

function validAttempt(receipt) {
  const keys = ['destination', 'payloadDigest', 'action', 'draftId', 'attempts', 'status', 'startedAt'];
  if (!instant(receipt.startedAt) || !destinationValid(receipt.destination) || !digest(receipt.payloadDigest) || !safeId(receipt.draftId)
      || ![1, 2].includes(receipt.attempts)) return false;
  const actions = receipt.destination.service === 'Wechatsync'
    ? ['draft', 'publish', 'withdraw'] : ['write', 'commit', 'push', 'deploy', 'publish', 'withdraw'];
  if (!actions.includes(receipt.action)) return false;
  if (receipt.status === 'success') return exact(receipt, [...keys, 'remoteId']) && safeId(receipt.remoteId);
  return ['timeout', 'rejected', 'unknown', 'pending'].includes(receipt.status) && exact(receipt, keys);
}

function reconcile(input) {
  if (!envelope(input, { actionKey: digest, receipt: record, readback: record })) {
    return { status: 'unknown', reason: 'invalid_envelope' };
  }
  const { actionKey, receipt, readback } = input;
  const outstanding = (status, reason) => ({ status, reason, remaining: [actionKey] });
  const unknown = () => outstanding('unknown', 'insufficient_evidence');
  const conflict = () => outstanding('conflict', 'inconsistent_evidence');
  if (input.evidence !== 'verified' || !validAttempt(receipt) || logicalKey(input, receipt) !== actionKey
      || readback.independent !== true || readback.reliable !== true || !instant(readback.observedAt)
      || laterThan(receipt.startedAt, readback.observedAt) || laterThan(readback.observedAt, input.now)
      || !destinationValid(readback.destination)
      || !digest(readback.payloadDigest) || !identifier(readback.action)) return unknown();
  const keys = ['destination', 'payloadDigest', 'action', 'independent', 'reliable', 'observedAt', 'status'];
  if (canonical(receipt.destination) !== canonical(readback.destination)
      || receipt.payloadDigest !== readback.payloadDigest || receipt.action !== readback.action) return conflict();
  if (readback.status === 'absent') {
    if (receipt.status === 'success' || 'remoteId' in readback) return conflict();
    if (!exact(readback, [...keys, 'noEffect', 'lateExcluded'])
        || readback.noEffect !== true || readback.lateExcluded !== true) return unknown();
    return outstanding('rejected', 'verified_nonwrite');
  }
  if (readback.status !== 'present' || !exact(readback, [...keys, 'remoteId'])
      || !safeId(readback.remoteId)) return unknown();
  if (receipt.status === 'rejected' || (receipt.remoteId && receipt.remoteId !== readback.remoteId)) return conflict();
  return { status: 'confirmed', remaining: [] };
}

module.exports = { prepare, preview, decide, reconcile };
