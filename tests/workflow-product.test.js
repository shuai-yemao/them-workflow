'use strict';

const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const plugin = require('../.codex-plugin/plugin.json');
const market = require('../.agents/plugins/marketplace.json');
const ui = plugin.interface;
const read = file => fs.readFileSync(path.join(root, file), 'utf8');

test('product identity matches the registered market and license', () => {
  expect(ui.displayName).toBe(market.interface.displayName);
  expect(ui.developerName).toBe(plugin.author.name);
  expect(ui.websiteURL).toBe(plugin.repository);
  expect(ui.brandColor).toBe('#7C3AED');
  expect(read('LICENSE')).toContain(plugin.license + ' License');
  expect(read('LICENSE')).toContain(ui.developerName);
});

test('Chinese prompts are distinct and available in the getting started guide', () => {
  expect(new Set(ui.defaultPrompt).size).toBe(3);
  for (const prompt of ui.defaultPrompt) expect(read('docs/getting-started.md')).toContain(prompt);
  for (const field of [plugin.description, ui.shortDescription, ui.longDescription, ...ui.defaultPrompt]) {
    expect(field).toMatch(/[\u4e00-\u9fff]/);
  }
});

test.each([
  [ui.logo, 512, 512],
  [ui.composerIcon, 96, 96],
  [ui.screenshots[0], 1440, 810]
])('local asset %s has the expected dimensions', (file, width, height) => {
  expect(file).toMatch(/^\.\/assets\/(?:previews\/)?[\w-]+\.png$/);
  const png = fs.readFileSync(path.join(root, file));
  expect(png.subarray(0, 8).toString('hex')).toBe('89504e470d0a1a0a');
  expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([width, height]);
});

test('the user guide covers each current Skill exactly once', () => {
  const ids = require('../skill-map.json').skills.map(s => s.id).sort();
  const linked = [...read('docs/skills.md').matchAll(/\(\.\.\/skills\/([^/]+)\/SKILL\.md\)/g)];
  expect(linked.map(m => m[1]).sort()).toEqual(ids);
  const readme = read('README.md');
  for (const name of ['installation', 'getting-started', 'skills', 'migration', 'troubleshooting', 'development']) {
    expect(readme).toContain('(docs/' + name + '.md)');
  }
});
