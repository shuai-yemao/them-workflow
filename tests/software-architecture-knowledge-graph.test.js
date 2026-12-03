'use strict';

const fs = require('node:fs');
const path = require('node:path');

const GRAPH_FILE = path.join(__dirname, '..', 'skills', 'workflow-review-gate', 'references', 'software-architecture-knowledge-graph.json');

describe('workflow software architecture knowledge graph', () => {
  const graph = JSON.parse(fs.readFileSync(GRAPH_FILE, 'utf8'));

  test('contains unique source, node, and edge IDs with valid references', () => {
    expect(graph.schema_version).toBe(1);
    for (const list of [graph.sources, graph.nodes, graph.edges]) {
      const ids = list.map((entry) => entry.id);
      expect(new Set(ids).size).toBe(ids.length);
    }
    const sources = new Set(graph.sources.map((source) => source.id));
    const nodes = new Set(graph.nodes.map((node) => node.id));
    for (const node of graph.nodes) expect(sources.has(node.source_id)).toBe(true);
    for (const edge of graph.edges) {
      expect(nodes.has(edge.from)).toBe(true);
      expect(nodes.has(edge.to)).toBe(true);
      expect(edge.evidence).toBeTruthy();
    }
  });

  test('keeps the App to Service and Platform to Impl boundaries explicit', () => {
    expect(graph.nodes.filter((node) => node.kind === 'layer').map((node) => node.label))
      .toEqual(expect.arrayContaining(['APP', 'Service', 'Platform', 'Impl', 'Vendor']));
    expect(graph.edges.find((edge) => edge.id === 'app-main-to-service'))
      .toEqual(expect.objectContaining({ from: 'app-main', to: 'service-api', relation: 'calls-contract' }));
    expect(graph.edges.find((edge) => edge.id === 'platform-mcu-to-impl-mcu'))
      .toEqual(expect.objectContaining({ from: 'platform-mcu-contract', to: 'impl-mcu-contract', relation: 'implemented-by' }));
  });
});
