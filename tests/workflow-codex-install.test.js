'use strict';

const fs = require('fs');
const path = require('path');
const os = require('os');
const { validateManifests } = require('../scripts/validate-manifests');

const market = '.agents/plugins/marketplace.json';
const codex = '.codex-plugin/plugin.json';
const files = [market, codex, '.cursor-plugin/plugin.json', '.cursor-plugin/marketplace.json',
  'descriptor.json', 'package.json', 'plugin.json'];

test.each([
  ['old marketplace', m => { m.name = 'them-devops'; }],
  ['old plugin', m => { m.plugins[0].name = 'mcu-workbench-workflow'; }],
  ['duplicate', m => m.plugins.push(m.plugins[0])],
  ['remote redirect', m => { m.plugins[0].source = { source: 'url', url: 'https://example.invalid' }; }],
  ['escaped root', m => { m.plugins[0].source.path = '../'; }],
  ['mixed source', m => { m.plugins[0].source.ref = 'develop'; }],
  ['missing policy', m => { delete m.plugins[0].policy; }],
  ['disabled', m => { m.plugins[0].policy.installation = 'NOT_AVAILABLE'; }],
  ['alias ID', (_, p) => { p.id = p.name; p.name = 'mcu-workbench-workflow'; }],
  ['extra root', (_, p) => { p.skills = ['./skills/', '../outside/']; }],
  ['version drift', (_, p) => { p.version = '1.0.0'; }]
])('rejects %s without changing the real marketplace', (_, mutate) => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'wf-id-'));
  try {
    for (const file of files) {
      fs.mkdirSync(path.dirname(path.join(root, file)), { recursive: true });
      fs.copyFileSync(path.join(__dirname, '..', file), path.join(root, file));
    }
    const validate = () => validateManifests({ pluginRoot: root });
    expect(validate().errors).toEqual([]);
    const read = file => JSON.parse(fs.readFileSync(path.join(root, file), 'utf8'));
    const m = read(market);
    const p = read(codex);
    mutate(m, p);
    fs.writeFileSync(path.join(root, market), JSON.stringify(m));
    fs.writeFileSync(path.join(root, codex), JSON.stringify(p));
    expect(validate().valid).toBe(false);
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});
