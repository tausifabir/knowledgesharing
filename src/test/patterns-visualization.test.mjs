import assert from 'node:assert/strict';
import { visualization, renderVisualization } from '../main/resources/static/patterns-visualization.mjs';
import { storyboard } from '../main/resources/static/patterns-animation.mjs';
const input = { message: '<img src=x>', addition: ' Extra' };
for (const pattern of ['singleton', 'prototype', 'simple-factory', 'factory-method', 'abstract-factory', 'builder', 'character-factory', 'character-builder', 'factory-vs-builder']) {
  const types = ['simple-factory', 'factory-method', 'abstract-factory'].includes(pattern) ? ['wedding', 'birthday', 'visiting', 'membership', 'gift', 'playing'] : pattern.startsWith('character') ? ['warrior', 'mage', 'archer'] : ['wedding', 'birthday'];
  for (const type of types) {
    const values = { ...input, type };
    const model = visualization(pattern, values);
    const ids = new Set(model.nodes.map(node => node.id));
    assert.equal(ids.size, model.nodes.length);
    model.edges.forEach(edge => { assert.ok(ids.has(edge.from)); assert.ok(ids.has(edge.to)); assert.ok(edge.label); });
    const steps = storyboard(pattern, values);
    steps.forEach((_, index) => assert.ok(model.nodes.some(node => node.steps.includes(index)), `${pattern}/${type}: inactive step ${index}`));
    [...model.nodes, ...model.edges].forEach(item => item.steps.forEach(index => assert.ok(index >= 0 && index < steps.length)));
    if (pattern === 'simple-factory') {
      assert.equal(model.nodes.filter(node => node.title.endsWith('Card')).length, 6);
      assert.equal(model.nodes.filter(node => node.detail === 'Selected concrete product').length, 1);
    }
  }
}
const prototype = visualization('prototype', input);
assert.equal(prototype.edges.find(edge => edge.from === 'template').to, prototype.edges.find(edge => edge.from === 'shallow').to);
assert.notEqual(prototype.edges.find(edge => edge.from === 'deep').to, prototype.edges.find(edge => edge.from === 'shallow').to);
class Element {
  children = [];
  attributes = {};
  classes = new Set();
  classList = { toggle: (key, value) => value ? this.classes.add(key) : this.classes.delete(key) };
  append(...nodes) { this.children.push(...nodes); }
  replaceChildren(...nodes) { this.children = nodes; }
  setAttribute(key, value) { this.attributes[key] = value; }
  removeAttribute(key) { delete this.attributes[key]; }
}
const original = globalThis.document;
try {
  const elements = new Map(['pattern-diagram', 'pattern-diagram-title', 'pattern-diagram-note', 'diagram-connections', 'diagram-scope', 'diagram-fit', 'diagram-zoom-in', 'diagram-zoom-out', 'diagram-reset', 'diagram-zoom'].map(id => ['#' + id, new Element()]));
  globalThis.document = { querySelector: selector => elements.get(selector), createElement: () => new Element(), createElementNS: () => new Element() };
  const highlight = renderVisualization('prototype', input);
  assert.ok(elements.get('#pattern-diagram-note').textContent.includes('<img src=x>'));
  assert.equal(elements.get('#pattern-diagram-note').children.length, 0);
  highlight(1);
  const rows = elements.get('#diagram-connections').children;
  assert.ok(rows[1].classes.has('diagram-active'));
  highlight(2);
  assert.ok(!rows[1].classes.has('diagram-active'));
  assert.ok(rows[2].classes.has('diagram-active'));
  renderVisualization('simple-factory', { type: 'gift' });
  assert.equal(elements.get('#diagram-connections').children.length, 3);
  elements.get('#diagram-scope').value = 'all';
  renderVisualization('simple-factory', { type: 'gift' });
  assert.equal(elements.get('#diagram-connections').children.length, 13);
  elements.get('#diagram-zoom-in').onclick();
  assert.equal(elements.get('#diagram-zoom').textContent, '120%');
  elements.get('#diagram-zoom-out').onclick();
  assert.equal(elements.get('#diagram-zoom').textContent, '100%');
  elements.get('#pattern-diagram').clientWidth = 860;
  elements.get('#diagram-fit').onclick();
  assert.equal(elements.get('#diagram-zoom').textContent, '50%');
  elements.get('#diagram-reset').onclick();
  assert.equal(elements.get('#diagram-zoom').textContent, '100%');
  assert.equal(elements.get('#pattern-diagram').scrollLeft, 0);
} finally { globalThis.document = original; }
console.log('Nine pattern diagrams, all branches, reference identity, step highlights, and safe rendering passed.');
