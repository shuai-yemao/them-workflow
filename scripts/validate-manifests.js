'use strict';

const fs = require('fs');
const path = require('path');
const { validateDescriptor } = require('../lib/contracts');

function validateManifests(options = {}) {
  const root = path.resolve(options.pluginRoot || path.resolve(__dirname, '..'));
  const errors = [];
  const read = relative => {
    try { return JSON.parse(fs.readFileSync(path.join(root, relative), 'utf8')); }
    catch (error) { errors.push(`${relative}: ${error.message}`); return {}; }
  };
  const descriptor = read('descriptor.json');
  const packageMetadata = read('package.json');
  const plugin = read('plugin.json');
  const codex = read('.codex-plugin/plugin.json');
  const cursor = read('.cursor-plugin/plugin.json');
  const codexMarketplace = read('.agents/plugins/marketplace.json');
  const cursorMarketplace = read('.cursor-plugin/marketplace.json');
  errors.push(...validateDescriptor(descriptor).errors);
  for (const [name, manifest] of Object.entries({ plugin, codex, cursor })) {
    if ((manifest.id || manifest.name) !== descriptor.id) errors.push(`${name} ID mismatch`);
    if (manifest.version !== descriptor.version) errors.push(`${name} version mismatch`);
    if (!(Array.isArray(manifest.skills) ? manifest.skills : [manifest.skills]).includes('./skills/')) errors.push(`${name} has no local Skill root`);
  }
  if (JSON.stringify(plugin.hosts) !== JSON.stringify(['codex', 'cursor'])) errors.push('plugin host list mismatch');
  if (packageMetadata.name !== descriptor.id || packageMetadata.version !== descriptor.version || packageMetadata.private !== false) errors.push('package metadata mismatch');
  if (codexMarketplace.name !== 'them-workflow' || codexMarketplace.interface?.displayName !== 'THEM Workflow') errors.push('Codex source metadata mismatch');
  if (!Array.isArray(codexMarketplace.plugins) || codexMarketplace.plugins.length !== 1 || codexMarketplace.plugins[0]?.name !== descriptor.id) errors.push('Codex source must register only this plugin');
  const entry = codexMarketplace.plugins?.[0];
  const source = entry?.source;
  if (codex.name !== 'them-workflow' || entry?.name !== codex.name || codex.skills !== './skills/') {
    errors.push('Codex requires them-workflow with a single ./skills/ root');
  }
  if (source?.source !== 'local' || source.path !== '.' || Object.keys(source).length !== 2) {
    errors.push('Codex marketplace must use the local repository root without redirects or ref overrides');
  }
  if (entry?.policy?.installation !== 'AVAILABLE' || entry.policy.authentication !== 'ON_INSTALL') {
    errors.push('Codex marketplace policy must allow installation with ON_INSTALL authentication');
  }
  if (!Array.isArray(cursorMarketplace.plugins) || cursorMarketplace.plugins.length !== 1 || cursorMarketplace.plugins[0]?.name !== descriptor.id) errors.push('Cursor metadata must register only this plugin');
  else if (cursorMarketplace.plugins[0].source !== '.' || !cursorMarketplace.plugins[0].description?.startsWith('THEM Workflow')) errors.push('Cursor metadata mismatch');
  return { valid: errors.length === 0, errors };
}

if (require.main === module) {
  const result = validateManifests();
  if (!result.valid) { console.error(result.errors.join('\n')); process.exitCode = 1; }
  else console.log('THEM Workflow manifests validated: package, plugin, Codex, Cursor');
}

module.exports = { validateManifests };
