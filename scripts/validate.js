'use strict';

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { validateDescriptor } = require('../lib/contracts');
const { validateSkillLinks } = require('../lib/skill-links');
const { validateManifests } = require('./validate-manifests');

const PLUGIN_ID = 'mcu-workbench-workflow';
const DEFAULT_PLUGIN_ROOT = path.resolve(__dirname, '..');
const hash = value => crypto.createHash('sha256').update(value).digest('hex');
const hashText = value => crypto.createHash('sha256').update(Buffer.isBuffer(value) ? value.toString('utf8').replace(/\r\n/g, '\n') : value.replace(/\r\n/g, '\n')).digest('hex');
const inside = (root, target) => {
  const relative = path.relative(root, target);
  return relative === '' || (!relative.startsWith(`..${path.sep}`) && relative !== '..' && !path.isAbsolute(relative));
};
const filesUnder = root => !fs.existsSync(root) ? [] : fs.readdirSync(root, { withFileTypes: true }).flatMap(entry => {
  if (entry.isDirectory() && ['.git', 'node_modules'].includes(entry.name)) return [];
  const file = path.join(root, entry.name);
  return entry.isDirectory() ? filesUnder(file) : entry.isFile() ? [file] : [];
}).sort();

function readJson(root, relative, errors) {
  try { return JSON.parse(fs.readFileSync(path.join(root, relative), 'utf8')); }
  catch (error) { errors.push(`${relative}: ${error.message}`); return null; }
}

function validateWorkflowPlugin(options = {}) {
  const pluginRoot = path.resolve(options.pluginRoot || DEFAULT_PLUGIN_ROOT);
  const projectRoot = options.projectRoot ? path.resolve(options.projectRoot) : null;
  const errors = [];
  const descriptor = readJson(pluginRoot, 'descriptor.json', errors);
  const pkg = readJson(pluginRoot, 'package.json', errors);
  const plugin = readJson(pluginRoot, 'plugin.json', errors);
  const map = readJson(pluginRoot, 'skill-map.json', errors);
  const hostManifests = ['.codex-plugin/plugin.json', '.cursor-plugin/plugin.json'];

  if (descriptor) errors.push(...validateDescriptor(descriptor).errors);
  if (descriptor?.id !== PLUGIN_ID || plugin?.id !== PLUGIN_ID || pkg?.name !== PLUGIN_ID) errors.push('plugin identity mismatch');
  for (const relative of hostManifests) {
    const manifest = readJson(pluginRoot, relative, errors);
    if (manifest && ((manifest.name || manifest.id) !== PLUGIN_ID || manifest.version !== descriptor?.version)) errors.push(`${relative}: plugin identity mismatch`);
  }
  if (map?.plugin !== PLUGIN_ID || !Array.isArray(map?.skills)) errors.push('skill-map.json identity or skills list is invalid');
  const skills = Array.isArray(map?.skills) ? map.skills : [];
  const ids = skills.map(skill => skill?.id);
  if (new Set(ids).size !== ids.length) errors.push('skill-map.json contains duplicate IDs');
  if (options.expectedIds && JSON.stringify(ids) !== JSON.stringify(options.expectedIds)) errors.push('skill-map IDs differ from the expected local set');
  const missingSkills = [];
  const skillRoots = [];
  for (const skill of skills) {
    if (!skill?.id || !skill.sourcePath || !skill.projectionPath) { errors.push('skill-map entry is incomplete'); continue; }
    if (path.isAbsolute(skill.sourcePath) || skill.sourcePath.split(/[\\/]/).includes('..')) { errors.push(`unsafe Skill source path: ${skill.id}`); continue; }
    if (path.isAbsolute(skill.projectionPath) || skill.projectionPath.split(/[\\/]/).includes('..')) { errors.push(`unsafe Skill projection path: ${skill.id}`); continue; }
    const source = path.resolve(pluginRoot, skill.sourcePath);
    const projection = path.resolve(pluginRoot, skill.projectionPath);
    if (!inside(path.join(pluginRoot, 'skills'), source)) errors.push(`Skill source escapes package: ${skill.id}`);
    if (!inside(path.join(pluginRoot, 'skills'), projection)) errors.push(`Skill projection escapes skills root: ${skill.id}`);
    if (!fs.existsSync(path.join(source, 'SKILL.md'))) missingSkills.push(skill.id);
    skillRoots.push({ id: skill.id, source, projection, projectionPath: skill.projectionPath });
  }
  if (missingSkills.length) errors.push(`missing local Skill source: ${missingSkills.join(', ')}`);
  for (const [alias, target] of Object.entries(map?.aliases || {})) if (!ids.includes(target)) errors.push(`alias ${alias} points outside this plugin: ${target}`);

  const sharedManifest = readJson(pluginRoot, 'references/shared-sources.json', errors);
  const sharedFiles = sharedManifest?.files || [];
  if (sharedManifest?.plugin !== PLUGIN_ID || !Array.isArray(sharedFiles)) errors.push('shared snapshot manifest identity is invalid');
  const sharedRoot = path.join(pluginRoot, 'references/shared');
  for (const item of sharedFiles) {
    if (!item?.packagePath || !item?.projectionPath || path.isAbsolute(item.packagePath) || item.packagePath.split(/[\\/]/).includes('..')) {
      errors.push(`invalid shared snapshot entry: ${item?.packagePath}`);
      continue;
    }
    const snapshot = path.resolve(sharedRoot, item.packagePath);
    const actualHash = hashText(fs.readFileSync(snapshot));
    if (!inside(sharedRoot, snapshot)) errors.push(`shared snapshot escapes: ${item.packagePath}`);
    else if (!fs.existsSync(snapshot)) errors.push(`shared snapshot missing: ${item.packagePath}`);
    else if (actualHash !== item.sha256) errors.push(`shared snapshot hash mismatch: ${item.packagePath} (${actualHash} != ${item.sha256})`);
  }

  const linkResult = validateSkillLinks({ root: pluginRoot, boundaryRoot: pluginRoot });
  if (linkResult.summary.errors) errors.push(`Workflow package has ${linkResult.summary.errors} broken Markdown links`);

  let projectionFileCount = 0;
  if (projectRoot) {
    const markerPath = path.join(projectRoot, 'skills', '.workflow-projections.json');
    if (!fs.existsSync(markerPath)) errors.push('missing Workflow projection marker');
    else {
      let marker;
      try { marker = JSON.parse(fs.readFileSync(markerPath, 'utf8')); }
      catch (error) { errors.push(`Workflow marker: ${error.message}`); }
      if (marker) {
        if (marker.schemaVersion !== '1.0.0' || marker.plugin !== PLUGIN_ID || !Array.isArray(marker.files)) errors.push('Workflow marker identity/schema invalid');
        const seen = new Set();
        const expected = [];
        for (const skill of skillRoots) for (const source of filesUnder(skill.source)) expected.push({ source, target: path.resolve(projectRoot, skill.projectionPath, path.relative(skill.source, source)) });
        for (const item of sharedFiles) {
          const source = path.resolve(sharedRoot, item.packagePath);
          expected.push({ source, target: path.resolve(projectRoot, item.projectionPath) });
        }
        projectionFileCount = marker.files.length;
        if (marker.files.length !== expected.length) errors.push(`Workflow marker file count mismatch: expected ${expected.length}, found ${marker.files.length}`);
        for (const entry of marker.files) {
          const target = path.resolve(projectRoot, entry.path);
          const source = path.resolve(pluginRoot, entry.source);
          if (seen.has(entry.path)) errors.push(`duplicate Workflow marker path: ${entry.path}`);
          seen.add(entry.path);
          if (!inside(path.join(projectRoot, 'skills'), target) || !fs.existsSync(target) || hash(fs.readFileSync(target)) !== entry.sha256) errors.push(`Workflow projection hash mismatch: ${entry.path}`);
          if (!inside(pluginRoot, source) || !fs.existsSync(source) || hash(fs.readFileSync(source)) !== entry.sourceSha256) errors.push(`Workflow projection source mismatch: ${entry.source}`);
          if (!expected.some(item => item.source === source && item.target === target)) errors.push(`unregistered Workflow projection: ${entry.path}`);
        }
      }
    }
  }
  errors.push(...validateManifests({ pluginRoot }).errors);
  return { valid: errors.length === 0, skillCount: skills.length, missingSkills, sharedFileCount: sharedFiles.length, externalDependencyCount: 0, projectionFileCount, linkErrors: linkResult.summary.errors, linkFindings: linkResult.findings, errors };
}

if (require.main === module) {
  const result = validateWorkflowPlugin();
  if (!result.valid) { console.error(result.errors.join('\n')); process.exitCode = 1; }
  else console.log(`THEM Workflow validation passed: ${result.skillCount} Skills and ${result.sharedFileCount} local references`);
}

module.exports = { validateWorkflowPlugin };
