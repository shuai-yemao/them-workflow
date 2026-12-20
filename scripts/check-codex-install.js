'use strict';

// Offline integration probe. Only the temporary Git fixture has writable refs.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { execFileSync } = require('node:child_process');
const { validateManifests } = require('./validate-manifests');

const root = path.resolve(__dirname, '..');
const id = 'them-workflow';
const legacy = 'mcu-workbench-workflow';
const manifest = '.codex-plugin/plugin.json';
const market = '.agents/plugins/marketplace.json';
const url = 'https://127.0.0.1:1/them-workflow.git';
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'wf-'));
const origin = path.join(tmp, 'repo');
const home = path.join(tmp, 'home');
const cache = path.join(home, 'plugins/cache');
const env = { ...process.env };
for (const key of Object.keys(env)) {
  if (/^(GIT_|CODEX_)/i.test(key)) delete env[key];
}
Object.assign(env, {
  CODEX_HOME: home, GIT_CONFIG_NOSYSTEM: '1', GIT_CONFIG_GLOBAL: path.join(tmp, 'gitconfig'),
  GIT_ALLOW_PROTOCOL: 'file', GIT_TERMINAL_PROMPT: '0'
});

function run(cwd, cmd, args, input) {
  return execFileSync(cmd, args, {
    env, cwd, input, timeout: 60000, maxBuffer: 32 * 1024 * 1024,
    stdio: ['pipe', 'pipe', 'pipe'], windowsHide: true
  });
}
const git = (...args) => run(origin, 'git', args).toString().trim();
const cli = (...args) => run(tmp, 'codex', ['plugin', ...args]).toString();
const read = file => JSON.parse(fs.readFileSync(file, 'utf8'));
const write = (file, obj) => fs.writeFileSync(file, JSON.stringify(obj, null, 2) + '\n');
const installed = () => JSON.parse(cli('list', '--json')).installed;
const add = name => cli('add', name + '@' + id);
const remove = name => cli('remove', name + '@' + id);
const tree = (name, version) => path.join(cache, id, name, version);

function commit(message) {
  git('add', '--all');
  git('-c', 'user.name=Fixture', '-c', 'user.email=fixture@example.invalid', 'commit', '-qm', message);
}

function files(dir, relative = '') {
  return fs.readdirSync(path.join(dir, relative), { withFileTypes: true }).flatMap(entry => {
    const name = path.join(relative, entry.name);
    assert(!entry.isSymbolicLink(), name);
    return entry.isDirectory() ? files(dir, name) : [name];
  }).sort();
}

function verify(version) {
  const dest = tree(id, version);
  const rows = installed().filter(p => p.marketplaceName === id);
  assert.deepEqual(rows.map(p => [p.pluginId, p.version, p.enabled]), [[id + '@' + id, version, true]]);
  const expected = [manifest];
  for (const dir of ['skills', 'references', 'assets']) {
    assert.deepEqual(files(dest, dir), files(origin, dir));
    expected.push(...files(origin, dir));
  }
  for (const name of expected) {
    assert(fs.readFileSync(path.join(dest, name)).equals(fs.readFileSync(path.join(origin, name))), name);
  }
  const entries = expected.filter(name => /^skills[\\/]([^\\/]+)[\\/]SKILL\.md$/.test(name));
  assert.equal(entries.length, 8);
  console.log(version, expected.length, 'files identical, 8 entries, enabled');
}

function installControl() {
  const dir = path.join(tmp, 'control');
  fs.mkdirSync(path.join(dir, '.codex-plugin'), { recursive: true });
  fs.mkdirSync(path.join(dir, '.agents/plugins'), { recursive: true });
  fs.mkdirSync(path.join(dir, 'skills/control'), { recursive: true });
  write(path.join(dir, manifest), { name: 'control', version: '1.0.0', description: 'Control', skills: './skills/' });
  write(path.join(dir, market), { name: 'control', plugins: [
    { name: 'control', source: { source: 'local', path: '.' } }
  ] });
  fs.writeFileSync(path.join(dir, 'skills/control/SKILL.md'), '---\nname: control\ndescription: Control\n---\nControl\n');
  fs.writeFileSync(path.join(home, 'config.toml'),
    '[marketplaces.control]\nsource_type = "local"\nsource = ' + JSON.stringify(dir) + '\n');
  cli('add', 'control@control');
  const control = () => installed().find(p => p.pluginId === 'control@control');
  const before = control();
  assert(before?.enabled);
  const file = path.join(cache, 'control/control/1.0.0/skills/control/SKILL.md');
  const original = fs.readFileSync(file);
  return () => {
    assert.deepEqual(control(), before);
    assert(original.equals(fs.readFileSync(file)));
  };
}

function probe() {
  fs.mkdirSync(home);
  fs.mkdirSync(origin);
  console.log(run(tmp, 'codex', ['--version']).toString().trim());
  assert.deepEqual(validateManifests().errors, []);
  git('init', '-q', '-b', 'main');
  git('config', '--global', 'url.' + pathToFileURL(origin).href + '.insteadOf', url);
  git('config', '--global', 'core.autocrlf', 'false');
  if (process.platform === 'win32') git('config', '--global', 'core.longpaths', 'true');
  const head = run(root, 'git', ['rev-parse', 'HEAD']).toString().trim();
  console.log('Runtime baseline', head);
  const dirs = ['skills', 'references'];
  const entries = run(root, 'git', ['ls-tree', '-r', head, '--', ...dirs]).toString().trim().split('\n');
  assert(entries.every(line => /^100(644|755) blob /.test(line)), 'Only regular files allowed');
  run(origin, 'tar', ['-xf', '-'], run(root, 'git', ['archive', head, '--', ...dirs]));
  for (const file of [manifest, market, ...files(root, 'assets')]) {
    const from = path.join(root, file);
    assert(fs.lstatSync(from).isFile() && fs.realpathSync(from) === from, file);
    fs.mkdirSync(path.dirname(path.join(origin, file)), { recursive: true });
    fs.copyFileSync(from, path.join(origin, file));
  }
  const plugin = read(path.join(origin, manifest));
  const catalog = read(path.join(origin, market));
  const version = plugin.version;
  assert.match(version, /^\d+\.\d+\.\d+$/);
  const next = version.replace(/\d+$/, n => String(Number(n) + 1));
  commit('candidate');
  git('branch', 'develop');
  const checkControl = installControl();
  cli('marketplace', 'add', url);
  add(id);
  verify(version);

  const marker = path.join('skills', 'workflow-review-gate', 'SKILL.md');
  const snapshot = path.join(home, '.tmp/marketplaces', id);
  const oldBytes = fs.readFileSync(path.join(tree(id, version), marker));
  fs.appendFileSync(path.join(origin, marker), '\nOffline fixture only\n');
  commit('same version, changed content');
  cli('marketplace', 'upgrade', id);
  const changed = fs.readFileSync(path.join(origin, marker));
  assert(changed.equals(fs.readFileSync(path.join(snapshot, marker))));
  const sameVersion = fs.readFileSync(path.join(tree(id, version), marker));
  assert(oldBytes.equals(sameVersion) || changed.equals(sameVersion));
  console.log('Same-version refresh:', changed.equals(sameVersion) ? 'updated' : 'old bytes retained');
  fs.appendFileSync(path.join(origin, marker), '\nSecond fixture revision\n');
  const removed = files(origin, 'references').find(name => name.endsWith('.md'));
  fs.unlinkSync(path.join(origin, removed));
  write(path.join(origin, manifest), { ...plugin, version: next });
  commit('synthetic update');
  cli('marketplace', 'upgrade', id);
  assert.equal(read(path.join(snapshot, manifest)).version, next);
  const cached = () => fs.readdirSync(path.join(cache, id, id));
  console.log('After refresh: source', next, 'cache before list', cached());
  console.log('Listed version', installed().filter(p => p.marketplaceName === id).map(p => p.version), 'cache after list', cached());
  assert.deepEqual(cached(), [next], 'Refresh did not replace the installed version');
  verify(next);
  assert(!fs.existsSync(path.join(tree(id, next), removed)));
  remove(id);
  cli('marketplace', 'remove', id);
  cli('marketplace', 'add', url, '--ref', 'develop');
  add(id);
  assert.equal(read(path.join(tree(id, version), manifest)).version, version);
  remove(id);
  cli('marketplace', 'remove', id);
  // Simulate interruption after removal. Restore the previous ref before retrying.
  checkControl();
  cli('marketplace', 'add', url, '--ref', 'develop');
  add(id);
  assert(oldBytes.equals(fs.readFileSync(path.join(tree(id, version), marker))));
  remove(id);
  cli('marketplace', 'remove', id);
  console.log('Interrupted migration: previous source restored');
  cli('marketplace', 'add', url);
  add(id);
  verify(next);
  checkControl();
  console.log('Same ID: develop to main passed');
  remove(id);

  // A synthetic old identity uses local files, never the historical GitHub URL.
  git('switch', '-q', 'develop');
  write(path.join(origin, manifest), { ...plugin, name: legacy, version: '1.0.0' });
  catalog.plugins[0].name = legacy;
  write(path.join(origin, market), catalog);
  commit('old identity');
  git('switch', '-q', 'main');
  cli('marketplace', 'remove', id);
  cli('marketplace', 'add', url, '--ref', 'develop');
  add(legacy);
  assert(installed().some(p => p.pluginId === legacy + '@' + id));
  remove(legacy);
  cli('marketplace', 'remove', id);
  cli('marketplace', 'add', url);
  add(id);
  verify(next);
  assert(!fs.existsSync(path.join(cache, id, legacy, '1.0.0')));
  checkControl();
  console.log('Control plugin preserved');
  console.log('Legacy identity removed and default source restored');
}

try {
  probe();
} catch (error) {
  console.error(error.message, error.stderr?.toString() || '');
  process.exitCode = 1;
} finally {
  fs.rmSync(tmp, { recursive: true, force: true, maxRetries: 3 });
}
