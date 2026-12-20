'use strict';

const { createHash } = require('node:crypto');

const denied = () => ({ status: 'denied' });
const validText = value => typeof value === 'string' && !/[\uD800-\uDFFF]/u.test(value);
const named = value => validText(value) && value.trim().length > 0;
const validScope = input => input?.schemaVersion === 1 && named(input.domain);
const hashOf = text => createHash('sha256').update(text, 'utf8').digest('hex');
const normalize = value => value.normalize('NFC').toLowerCase().trim().replace(/\s+/gu, ' ');
const unique = items => [...new Set(items)].sort();

function relative(path) {
  return named(path) && !/[\\:\x00-\x1f]/u.test(path) &&
    path.split('/').every(part => part && !/[. ]$/u.test(part) &&
      !/^(?:aux|nul|prn|con|com[1-9]|lpt[1-9])(?:\.|$)/iu.test(part));
}

function words(value, isolated = false) {
  const result = [];
  for (const [word] of normalize(value).matchAll(/\p{Script=Han}+|[\p{Script=Latin}\d_]+(?:[.-][\p{Script=Latin}\d_]+)*(?:\+\+|#)?/gu)) {
    if (!/\p{Script=Han}/u.test(word)) result.push(word);
    else {
      const chars = [...word];
      if (isolated && chars.length === 1) result.push(word);
      for (let i = 1; i < chars.length; i++) result.push(chars[i - 1] + chars[i]);
    }
  }
  return unique(result);
}

// Only literal scalar lists are supported. Never interpret YAML tags or references.
function metadata(lines, aliases, tags, state) {
  if (lines[0]?.trimEnd() !== '---') return 0;
  const end = lines.findIndex((line, i) => i > 0 && /^(---|\.\.\.)\s*$/.test(line));
  if (end < 0) { state.incomplete = true; return lines.length; }
  let field;
  for (const line of lines.slice(1, end)) {
    const key = /^(aliases|alias|tags|tag):\s*(.*)$/i.exec(line);
    const item = /^\s*-\s+(.+)$/.exec(line);
    if (key) field = /^a/i.test(key[1]) ? aliases : tags;
    else if (!item) field = undefined;
    if (!field) continue;
    const raw = (key ? key[2] : item[1]).trim();
    if (!raw) continue;
    const list = raw.startsWith('[') && raw.endsWith(']') ? raw.slice(1, -1).split(',') : [raw];
    for (const entry of list) {
      const scalar = /^(?:"([^"]+)"|'([^']+)'|([^!&*|>{}[\]'"][^{}[\]'"]*))$/u.exec(entry.trim());
      const value = scalar?.slice(1).find(Boolean)?.trim();
      if (value && !/:\s/.test(value)) field.push(value); else state.incomplete = true;
    }
    if (key) field = undefined;
  }
  return end + 1;
}

function inline(line, section, links) {
  const pattern = /\\[\\!\[\]#\x60]|(!?)\[\[((?:\\.|[^\\\[\]])+)\]\]/gu;
  const plain = line.replace(pattern, (match, embed, content) => {
    if (!content) return ' ';
    const [target, label = ''] = content.split(/(?<!\\)\|/, 2).map(s => s.trim().replace(/\\([|\]])/g, '$1'));
    if (target && (!target.split('#')[0] || relative(target.split('#')[0]))) {
      links.push({ source: section.key, target, label, embed: Boolean(embed) });
    }
    return ' ';
  });
  return plain.replace(/(^|\s)#([\p{L}\p{N}_/-]+)/gu, (_, space, tag) => {
    section.tags.push(tag);
    return space;
  });
}

// Pair only whole, equal-length delimiter runs within one Markdown block.
// A lone opening tick remains literal. Positions here are transient character offsets.
function spanEnds(lines, offset) {
  const ends = new Map();
  let next = new Map();
  for (let i = lines.length - 1; i >= offset; i--) {
    const line = lines[i];
    if (!line.trim() || /^ {0,3}(?:\x60{3,}|~{3,})/.test(line)) {
      next = new Map();
      continue;
    }
    const heading = /^ {0,3}#{1,6}(?:\s|$)/.test(line);
    if (heading) next = new Map();
    for (const run of [...line.matchAll(/\x60+/g)].reverse()) {
      const width = run[0].length;
      if (next.has(width)) ends.set(i + ':' + run.index, next.get(width));
      next.set(width, { line: i, end: run.index + width });
    }
    if (heading) next = new Map();
  }
  return ends;
}

function visibleLine(line, state, i, ends) {
  let result = '', cursor = 0;
  const markers = /\\.|\x60+|<!--|%%/g;
  while (cursor < line.length) {
    if (state.span) {
      if (state.span.line > i) return result;
      cursor = state.span.end;
      state.span = null;
      result += ' ';
    } else if (state.close) {
      const end = line.indexOf(state.close, cursor);
      if (end < 0) return result;
      cursor = end + state.close.length;
      state.close = '';
      result += ' ';
    } else {
      markers.lastIndex = cursor;
      const match = markers.exec(line);
      if (!match) return result + line.slice(cursor);
      result += line.slice(cursor, match.index);
      if (match[0] === '<!--') state.close = '-->';
      else if (match[0] === '%%') state.close = '%%';
      else if (ends.has(i + ':' + match.index)) state.span = ends.get(i + ':' + match.index);
      else result += match[0];
      cursor = markers.lastIndex;
    }
  }
  return result;
}

function parse(input) {
  if (!validScope(input) || !relative(input.path) || !validText(input.text)) return denied();
  const { schemaVersion, domain, path, text } = input;
  const aliases = [], tags = [], sections = [], links = [];
  const lines = text.replace(/^\uFEFF/, '').match(/[^\r\n]*(?:\r\n?|\n|$)/g);
  const state = { incomplete: false, close: '' };
  const offset = metadata(lines.map(line => line.trimEnd()), aliases, tags, state);
  const ends = spanEnds(lines, offset);
  const chain = [], counts = new Map();
  let start = text.startsWith('\uFEFF') ? 3 : 0;
  let current, fence;

  function begin(title, level, line) {
    while (chain.length && chain.at(-1)[0] >= level) chain.pop();
    const prefix = JSON.stringify([chain, level, title]);
    const ordinal = (counts.get(prefix) || 0) + 1;
    counts.set(prefix, ordinal);
    if (level) chain.push([level, title, ordinal]);
    const key = JSON.stringify([domain, path, chain]);
    current = { key, title, level, line, start, end: start, titleTerms: words(title), terms: [], tags: [] };
    sections.push(current);
  }

  for (const [i, raw] of lines.entries()) {
    let line = raw.replace(/[\r\n]+$/, '');
    const end = start + Buffer.byteLength(raw);
    if (i >= offset && raw) {
      if (!fence && (state.close || state.span || !/^ {0,3}(\x60{3,}|~{3,})|^(?: {4}|\t)/.test(line))) line = visibleLine(line, state, i, ends);
      const marker = /^ {0,3}(\x60{3,}|~{3,})(.*)$/.exec(line);
      const heading = !fence && /^ {0,3}(#{1,6})(?:[ \t]+(.*)|$)/.exec(line);
      if (heading) begin((heading[2] || '').replace(/\s+#+\s*$/, '').trim(), heading[1].length, i + 1);
      if (!current && line.trim()) begin('', 0, i + 1);
      if (fence) {
        if (marker && marker[1].startsWith(fence) && !marker[2].trim()) fence = undefined;
      } else if (marker) fence = marker[1];
      else if (current && !/^(?: {4}|\t)/.test(line)) {
        const plain = inline(line, current, links);
        if (!heading) for (const term of words(plain, true)) current.terms.push(term);
      }
      if (current) current.end = end;
    }
    start = end;
  }
  if (!current) begin('', 0, offset + 1);
  for (const section of sections) {
    section.terms = unique(section.terms);
    section.tags = unique(section.tags);
  }
  return { schemaVersion, domain, path, hash: hashOf(text), incomplete: state.incomplete || Boolean(state.close), aliases: unique(aliases), tags: unique(tags), sections, links };
}

const byBytes = (a, b) => Buffer.compare(Buffer.from(a), Buffer.from(b));
const stem = path => path.replace(/\.md$/i, '');
const basename = path => stem(path.slice(path.lastIndexOf('/') + 1));
const directory = path => path.slice(0, path.lastIndexOf('/') + 1);
const pathKey = path => 'path:' + normalize(stem(path));
const nameKey = name => 'name:' + normalize(name);
const table = source => Object.assign(Object.create(null), source);
const strings = values => Array.isArray(values) && values.every(validText);

function validShard(shard, domain) {
  if (!validScope(shard) || shard.domain !== domain || !relative(shard.path) ||
      !/^[a-f0-9]{64}$/.test(shard.hash) || !strings(shard.aliases) || !strings(shard.tags) ||
      !Array.isArray(shard.sections) || !shard.sections.length || !Array.isArray(shard.links)) return false;
  const keys = new Set();
  for (const s of shard.sections) {
    if (!s || !named(s.key) || keys.has(s.key) || !validText(s.title) || !strings(s.terms) ||
        !strings(s.titleTerms) || !strings(s.tags) || !Number.isSafeInteger(s.start) ||
        !Number.isSafeInteger(s.end) || s.start < 0 || s.end < s.start ||
        !Number.isSafeInteger(s.line) || s.line < 1 || !Number.isInteger(s.level) ||
        s.level < 0 || s.level > 6) return false;
    let key;
    try { key = JSON.parse(s.key); } catch { return false; }
    if (!Array.isArray(key) || key[0] !== domain || key[1] !== shard.path || !Array.isArray(key[2])) return false;
    keys.add(s.key);
  }
  return shard.links.every(link => link && keys.has(link.source) && named(link.target) &&
    (link.target.startsWith('#') || relative(link.target.split('#')[0])) &&
    validText(link.label) && typeof link.embed === 'boolean');
}

function lookupKeys(shard) {
  return unique([pathKey(shard.path), nameKey(basename(shard.path)), ...shard.aliases.map(nameKey),
    ...shard.sections.filter(s => s.title).map(s => nameKey(s.title))]);
}

// Arrays in untouched buckets belong to the previous snapshot. Replace only edited lists.
function posting(map, key, value, add) {
  const list = map[key] || [];
  if (add) {
    if (!list.includes(value)) map[key] = [...list, value].sort(byBytes);
  } else {
    const rest = list.filter(item => item !== value);
    if (rest.length) map[key] = rest;
    else delete map[key];
  }
}

function indexShard(shard, names, buckets, add) {
  for (const key of lookupKeys(shard)) posting(names, key, shard.path, add);
  const fileTerms = [basename(shard.path), ...shard.aliases, ...shard.tags].flatMap(value => words(value));
  for (const [i, section] of shard.sections.entries()) {
    const terms = unique([...section.terms, ...section.titleTerms, ...section.tags.flatMap(value => words(value)),
      ...(i === 0 ? fileTerms : [])]);
    for (const term of terms) {
      if (!/^\p{Script=Han}$/u.test(term)) posting(buckets, term, section.key, add);
    }
  }
}

function resolveLink(from, link, names, shards, complete) {
  const [file, ...parts] = link.target.split('#');
  const anchor = normalize(parts.join('#'));
  const explicit = file.includes('/');
  const lookup = !file ? pathKey(from) : explicit ? pathKey(file) : nameKey(stem(file));
  let candidates = !file ? [from] : names[lookup] || [];
  if (file && !explicit) {
    const local = candidates.filter(path => normalize(directory(path)) === normalize(directory(from)));
    if (local.length) candidates = local;
  }
  const sections = [];
  if (anchor) candidates = candidates.filter(path => {
    const matches = shards[path].sections.filter(s => normalize(s.title) === anchor);
    for (const s of matches) sections.push(s.key);
    return matches.length > 0;
  });
  const status = link.embed ? 'attachment' : !complete ? 'uncovered' :
    candidates.length > 1 || sections.length > 1 ? 'ambiguous' : candidates.length ? 'resolved' : 'unresolved';
  return { ...link, from, lookup, candidates, sections, status };
}

function dependencies(edge) {
  return unique([edge.lookup, ...edge.candidates.map(pathKey)]);
}

function update(input) {
  if (!validScope(input)) return denied();
  const { schemaVersion, domain, previous, changes, deleted, complete } = input;
  if (typeof complete !== 'boolean' || !Array.isArray(changes) || !Array.isArray(deleted) ||
      !deleted.every(relative) || !changes.every(s => validShard(s, domain))) return denied();
  if (previous !== null && (!validScope(previous) || previous.domain !== domain ||
      typeof previous.complete !== 'boolean' || !Array.isArray(previous.edges) ||
      !['shards', 'names', 'reverse', 'buckets'].every(k => previous[k] && typeof previous[k] === 'object' &&
        !Array.isArray(previous[k])) || !Object.entries(previous.shards).every(([path, s]) =>
          relative(path) && validShard(s, domain) && s.path === path))) return denied();

  const incoming = new Map(changes.map(s => [s.path, s]));
  const paths = new Set([...incoming.keys(), ...deleted]);
  if (paths.size !== changes.length + deleted.length) return denied();
  const shards = table(previous?.shards);
  const changed = [...incoming.keys()].filter(path => shards[path]?.hash !== incoming.get(path).hash).sort(byBytes);
  const removed = deleted.filter(path => shards[path]).sort(byBytes);
  const affected = new Set([...changed, ...removed]);

  const names = table(previous?.names), buckets = table(previous?.buckets), reverse = table(previous?.reverse);

  // Probe both old and new lookup keys, including previously unique and broken links.
  for (const path of [...changed, ...removed]) {
    const old = shards[path], next = incoming.get(path);
    for (const shard of [old, next]) {
      if (!shard) continue;
      for (const key of lookupKeys(shard)) for (const source of reverse[key] || []) affected.add(source);
      indexShard(shard, names, buckets, shard === next);
    }
    if (next) shards[path] = next;
    else delete shards[path];
  }

  const covered = complete && !Object.values(shards).some(s => s.incomplete);
  if (previous && previous.complete !== covered) for (const edge of previous.edges) affected.add(edge.from);
  const edges = [];
  for (const edge of previous?.edges || []) {
    if (!affected.has(edge.from)) edges.push(edge);
    else for (const key of dependencies(edge)) posting(reverse, key, edge.from, false);
  }
  const sources = [...affected].filter(path => shards[path]).sort(byBytes);
  for (const from of sources) {
    for (const link of shards[from].links) {
      const edge = resolveLink(from, link, names, shards, covered);
      edges.push(edge);
      for (const key of dependencies(edge)) posting(reverse, key, from, true);
    }
  }
  edges.sort((a, b) => byBytes(a.from, b.from));
  const manifest = Object.keys(shards).sort(byBytes).map(path => [path, shards[path].hash]);
  const digest = hashOf(JSON.stringify([schemaVersion, domain, covered, manifest]));
  return { schemaVersion, domain, complete: covered, shards, names, edges, reverse, buckets, digest,
    changeSet: { changed, deleted: removed, affected: sources } };
}

function location(shard, section) {
  const { schemaVersion, domain, path, hash } = shard;
  const { title, key, line, start, end } = section;
  return { schemaVersion, domain, path, hash, title, key, line, start, end };
}

function quarantined(value) {
  return value.revoked || value.expired || value.deleted === true || value.conflict || value.stale;
}

function rank(shard, section, term, terms, single) {
  const first = section === shard.sections[0];
  const title = normalize(section.title);
  const names = first ? [basename(shard.path), ...shard.aliases].map(normalize) : [];
  const tags = first ? [...shard.tags, ...section.tags] : section.tags;
  if (term === title || names.includes(term)) return 1;
  if (single) {
    if ([title, ...names].some(name => name.includes(term))) return 2;
    if (tags.some(tag => tag.includes(term))) return 3;
    return section.terms.some(word => word.includes(term)) ? 4 : 0;
  }
  if (!terms.length) return 0;
  const heading = new Set([...section.titleTerms, ...names.flatMap(value => words(value))]);
  if (terms.every(word => heading.has(word))) return 2;
  const tagged = new Set(tags.flatMap(value => words(value)));
  if (terms.every(word => tagged.has(word))) return 3;
  const body = new Set(section.terms);
  return terms.every(word => body.has(word) || heading.has(word)) ? 4 : 0;
}

function query(input) {
  if (!validScope(input) || quarantined(input)) return denied();
  const { index, domain, path, pairs, term } = input;
  if (!validScope(index) || index.domain !== domain || quarantined(index) || !named(term) ||
      (path !== undefined && !relative(path)) || !index.shards || !index.buckets || !index.names ||
      !Array.isArray(index.edges) || typeof index.complete !== 'boolean') return denied();
  let needle = normalize(term);
  if (pairs !== undefined) {
    if (!pairs || typeof pairs !== 'object' || Array.isArray(pairs)) return denied();
    const translations = new Set();
    for (const [source, target] of Object.entries(pairs)) {
      if (!named(source) || !named(target)) return denied();
      if (normalize(source) === needle) translations.add(normalize(target));
    }
    if (translations.size > 1) return denied();
    if (translations.size) needle = [...translations][0];
  }

  const single = /^\p{Script=Han}$/u.test(needle);
  const [file, ...parts] = needle.split('#');
  const anchor = parts.join('#');
  const explicit = file.includes('/') || file.endsWith('.md') || Boolean(anchor);
  const terms = words(needle);
  const paths = new Set();
  if (path !== undefined) paths.add(path);
  else if (explicit) {
    const lookup = file.includes('/') || file.endsWith('.md') ? pathKey(file) : nameKey(file);
    for (const candidate of index.names[lookup] || []) paths.add(candidate);
  } else if (!single) {
    for (const word of terms) {
      const bucket = Object.hasOwn(index.buckets, word) ? index.buckets[word] : [];
      if (!strings(bucket)) return denied();
      for (const key of bucket) {
        let decoded;
        try { decoded = JSON.parse(key); } catch { return denied(); }
        if (!Array.isArray(decoded) || decoded[0] !== domain || !relative(decoded[1])) return denied();
        paths.add(decoded[1]);
      }
    }
  }

  const results = new Map(), aliasSources = new Set();
  function add(shard, section, score) {
    if (score && !results.has(section.key)) results.set(section.key, { score, hit: location(shard, section) });
  }
  function read(candidate) {
    if (!Object.hasOwn(index.shards, candidate)) return null;
    const shard = index.shards[candidate];
    return validShard(shard, domain) && shard.path === candidate && !quarantined(shard) ? shard : null;
  }
  for (const candidate of paths) {
    if (path !== undefined && !Object.hasOwn(index.shards, candidate)) continue;
    const shard = read(candidate);
    if (!shard) return denied();
    if (explicit) {
      if (file && normalize(stem(candidate)) !== stem(file) &&
          (file.includes('/') || normalize(basename(candidate)) !== stem(file))) continue;
      for (const s of shard.sections) {
        if (anchor ? normalize(s.title) === anchor : s === shard.sections[0]) add(shard, s, 1);
      }
    } else {
      if (shard.aliases.some(alias => normalize(alias) === needle)) aliasSources.add(candidate);
      for (const s of shard.sections) add(shard, s, rank(shard, s, needle, terms, single));
    }
  }

  // Freeze direct sources before expanding. An associated note cannot start another hop.
  const direct = new Set(results.keys());
  if (path === undefined && direct.size) {
    for (const edge of index.edges) {
      if ((!direct.has(edge.source) && !aliasSources.has(edge.from)) || edge.status !== 'resolved' || edge.embed) continue;
      const target = read(edge.candidates[0]);
      if (!target) return denied();
      const destination = edge.sections.length ? target.sections.find(s => s.key === edge.sections[0]) : target.sections[0];
      if (!destination) return denied();
      add(target, destination, 5);
    }
  }
  const order = [...results.values()].sort((a, b) => a.score - b.score ||
    byBytes(a.hit.path, b.hit.path) || a.hit.start - b.hit.start);
  const status = !index.complete ? 'partial' : !order.length ? 'missing' :
    order[0].score === order[1]?.score ? 'ambiguous' : 'hit';
  return { status, hits: order.slice(0, 3).map(row => row.hit), more: order.length > 3 };
}

function verify(input) {
  if (!validScope(input) || quarantined(input)) return denied();
  const { hit, text, domain, schemaVersion } = input;
  if (!validScope(hit) || hit.domain !== domain || quarantined(hit) ||
      !relative(hit.path) || !validText(text)) return denied();
  const shard = parse({ schemaVersion, domain, path: hit.path, text });
  if (shard.hash !== hit.hash) return denied();
  const section = shard.sections.find(s => s.key === hit.key);
  if (!section || ['line', 'title', 'start', 'end'].some(field => section[field] !== hit[field])) return denied();
  const bytes = Buffer.from(text);
  let end = Math.min(section.end, section.start + 2048);
  while (end < section.end && (bytes[end] & 0xc0) === 0x80) end--;
  return { status: 'verified', snippet: bytes.toString('utf8', section.start, end), more: end < section.end };
}

module.exports = { parse, update, query, verify };
