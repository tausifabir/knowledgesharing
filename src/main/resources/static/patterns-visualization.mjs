import { simpleProducts } from './patterns-products.mjs';

// Dependency-free schematics. Coordinates describe layout, never JVM memory locations.
export function visualization(pattern, input) {
  const selected = simpleProducts.find(product => product.type === input.type) || simpleProducts[0];
  const family = selected.name;
  const kind = ({ warrior: 'Warrior', mage: 'Mage', archer: 'Archer' })[input.type] || 'Warrior';
  const node = (id, title, detail, column, row, steps) => ({ id, title, detail, column, row, steps });
  const edge = (from, to, label, steps) => ({ from, to, label, steps });
  const branches = `Available families: ${simpleProducts.map(product => product.name).join(', ')}.`;
  switch (pattern) {
    case 'singleton': return {
      title: 'Singleton · two references, one board',
      note: 'Alice and Bob both hold the same Whiteboard.INSTANCE. write() replaces its shared text; read() returns text, not a copied board.',
      nodes: [node('alice', 'Alice reference', 'Whiteboard.getInstance()', 0, 0, [0, 2]), node('board', 'Whiteboard.INSTANCE', 'One shared object', 1, 0, [0, 1, 2, 3]), node('bob', 'Bob reference', 'Whiteboard.getInstance()', 2, 0, [1, 3])],
      edges: [edge('alice', 'board', 'same reference / write', [0, 2]), edge('bob', 'board', 'same reference / read', [1, 3])]
    };
    case 'prototype': return {
      title: 'Prototype · shared versus copied message',
      note: `Arrows mean message references. After appending through shallow copy, template and shallow share text: ${input.message ?? ''}${input.addition ?? ''}. Deep retains: ${input.message ?? ''}. Both copies exist before mutation.`,
      nodes: [node('template', 'Template card', 'guestName: Guest', 0, 0, [0, 1, 2, 3]), node('shallow', 'Shallow-copy card', 'New outer card', 0, 1, [1, 3]), node('deep', 'Deep-copy card', 'New outer card', 0, 2, [2, 3]), node('shared', 'Shared StringBuilder', 'Template + shallow message', 1, 0, [0, 1, 3]), node('copied', 'Copied StringBuilder', 'Independent deep message', 1, 2, [2, 3])],
      edges: [edge('template', 'shared', 'message reference', [0, 1, 3]), edge('shallow', 'shared', 'same message reference', [1, 3]), edge('deep', 'copied', 'new message buffer', [2, 3])]
    };
    case 'simple-factory': return {
      title: `Simple Factory · ${family} branch selected`,
      note: `${branches} Only ${selected.product} is constructed in this run. All six implement common.invitation.Invitation; adding branches does not change the pattern.`,
      nodes: [node('caller', 'Caller', `type: ${selected.type}`, 0, 2, [0, 4]), node('factory', 'InvitationFactory', 'static create(type)', 1, 2, [1, 2, 3]), ...simpleProducts.map((product, index) => node(product.type, product.product, product === selected ? 'Selected concrete product' : 'Alternative · not created', 2, index, product === selected ? [2, 3, 4] : [])), node('contract', 'Invitation', 'message(): String', 3, 2, [3, 4])],
      edges: [edge('caller', 'factory', 'create(type)', [0, 1]), ...simpleProducts.map(product => edge('factory', product.type, product === selected ? 'creates selected' : 'alternative branch', product === selected ? [1, 2] : [])), ...simpleProducts.map(product => edge(product.type, 'contract', 'implements', product === selected ? [3, 4] : []))]
    };
    case 'factory-method': return {
      title: `Factory Method · ${family}Event override`,
      note: `${branches} Caller chooses event subclass. Inherited prepareInvitation() invokes protected creation override; its final return is String, not Invitation.`,
      nodes: [node('caller', 'Caller', `Chooses ${family}Event`, 0, 0, [0, 2]), node('base', 'InvitingEvent', 'prepareInvitation()', 1, 0, [0, 1, 2]), node('event', `${family}Event`, 'overrides createInvitation()', 1, 1, [1]), node('product', selected.product, 'implements Invitation', 2, 1, [1, 2])],
      edges: [edge('caller', 'base', 'prepareInvitation()', [0, 1]), edge('event', 'base', 'extends', [0]), edge('base', 'event', 'dispatch creation', [1]), edge('event', 'product', 'creates / returns Invitation', [1]), edge('base', 'caller', 'prepared message String', [2])]
    };
    case 'abstract-factory': return {
      title: `Abstract Factory · matching ${family} products`,
      note: `${branches} Both products come from the same selected factory. prepareMatchingSet(factory) creates another pair and returns combined String, not a set object.`,
      nodes: [node('caller', 'Caller', 'Selects one family factory', 0, 0, [0, 3]), node('contract', 'EventFactory', 'Two creation contracts', 1, 0, [0]), node('factory', `${family}Factory`, 'implements EventFactory', 1, 1, [0, 1, 2, 3]), node('card', selected.product, 'implements Invitation', 2, 0, [1, 3]), node('envelope', `${family}Envelope`, 'implements Envelope', 2, 2, [2, 3])],
      edges: [edge('caller', 'contract', 'chooses factory', [0]), edge('factory', 'contract', 'implements', [0]), edge('factory', 'card', 'createInvitation()', [1, 3]), edge('factory', 'envelope', 'createEnvelope()', [2, 3])]
    };
    case 'builder':
    case 'character-builder': {
      const character = pattern === 'character-builder';
      const name = character ? `${kind}Builder` : `${family}BuilderInvitation`;
      const fields = character ? ['weapon', 'armor', 'specialAbility', 'level', 'comboSkills'] : ['recipient', 'venue', 'theme', ...(family === 'Birthday' ? ['dressCode'] : [])];
      const last = fields.length + 1;
      return {
        title: character ? `Character Builder · ${kind} configuration and snapshot` : `Builder · ${family} configuration and product`,
        note: character ? 'build() returns a separate instance of the same builder class. It remains mutable; choosing class does not automatically change gear settings.' : 'Setters return the same builder. build() validates and creates a separate invitation with final String fields. Reusing builder cannot change earlier products.',
        nodes: [node('caller', 'Caller', 'Supplies configuration', 0, 0, [0, ...fields.map((_, index) => index + 1)]), node('builder', character ? name : `${name}.Builder`, 'Mutable settings', 1, 0, [0, ...fields.map((_, index) => index + 1)]), node('product', name, character ? 'New mutable snapshot' : 'New immutable product', 2, 0, [last])],
        edges: [edge('caller', 'builder', 'setters: same builder', fields.map((_, index) => index + 1)), edge('builder', 'product', 'build(): new instance', [last])]
      };
    }
    case 'character-factory': return {
      title: `Character Factory · ${kind} equipment family`,
      note: 'Creator supplies Weapon, Armor, SpecialAbility implementations using lambdas. spawnCharacter() reads their names and returns loadout String; no Character entity is created.',
      nodes: [node('caller', 'Caller', 'Selects character creator', 0, 1, [0, 4]), node('creator', `${kind}Creator`, 'extends CharacterCreator', 1, 1, [0, 1, 2, 3, 4]), ...['Weapon', 'Armor', 'SpecialAbility'].map((name, index) => node(name, name, 'Lambda product · name()', 2, index, [index + 1, 4]))],
      edges: [edge('caller', 'creator', 'spawnCharacter()', [0, 4]), ...['Weapon', 'Armor', 'SpecialAbility'].map((name, index) => edge('creator', name, `create${name}()`, [index + 1, 4]))]
    };
    case 'factory-vs-builder': return {
      title: 'Factory versus Builder · select or configure',
      note: 'Same form JSON is sent to two independent endpoints concurrently. Factory reads type only; builder uses custom settings. Two separate products, no shared mutable configuration.',
      nodes: [node('input', 'Same form inputs', 'type + custom settings', 0, 1, [0]), node('factory', 'InvitationFactory', 'Uses type only', 1, 0, [1]), node('builder', `${family} invitation builder`, 'Stores custom settings', 1, 2, [2]), node('fixed', `${family}Card`, 'Fixed product message', 2, 0, [1, 3]), node('custom', `${family}BuilderInvitation`, 'Personalized message', 2, 2, [3])],
      edges: [edge('input', 'factory', 'type', [0, 1]), edge('input', 'builder', 'custom settings', [0, 2]), edge('factory', 'fixed', 'create(type)', [1]), edge('builder', 'custom', 'build()', [3])]
    };
    default: throw new Error(`Unknown visualization: ${pattern}`);
  }
}

export function renderVisualization(pattern, input) {
  const host = document.querySelector('#pattern-diagram');
  if (!host) return () => {};
  const model = visualization(pattern, input);
  const scope = document.querySelector('#diagram-scope');
  if (scope?.value !== 'all') {
    model.nodes = model.nodes.filter(node => node.steps.length);
    const ids = new Set(model.nodes.map(node => node.id));
    model.edges = model.edges.filter(edge => ids.has(edge.from) && ids.has(edge.to));
    if (pattern === 'simple-factory') model.nodes.forEach(node => { node.row = 0; });
  }
  const svgNS = 'http://www.w3.org/2000/svg';
  const svgElement = (tag, attributes = {}, text) => {
    const element = document.createElementNS(svgNS, tag);
    Object.entries(attributes).forEach(([key, value]) => element.setAttribute(key, String(value)));
    if (text !== undefined) element.textContent = text;
    return element;
  };
  const width = (Math.max(...model.nodes.map(node => node.column)) + 1) * 430;
  const height = (Math.max(...model.nodes.map(node => node.row)) + 1) * 150 + 30;
  const svg = svgElement('svg', { viewBox: `0 0 ${width} ${height}`, role: 'img', 'aria-labelledby': 'diagram-title diagram-description', width, height });
  svg.append(svgElement('title', { id: 'diagram-title' }, model.title), svgElement('desc', { id: 'diagram-description' }, model.note));
  const defs = svgElement('defs');
  const marker = svgElement('marker', { id: 'diagram-arrow', viewBox: '0 0 10 10', refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: 'auto-start-reverse' });
  marker.append(svgElement('path', { d: 'M 0 0 L 10 5 L 0 10 z', fill: 'currentColor' }));
  defs.append(marker);
  svg.append(defs);
  const tracked = [];
  model.edges.forEach(edge => {
    const from = model.nodes.find(node => node.id === edge.from);
    const to = model.nodes.find(node => node.id === edge.to);
    const vertical = from.column === to.column;
    const forward = to.column > from.column;
    const down = to.row > from.row;
    const x1 = from.column * 430 + (vertical ? 140 : forward ? 260 : 20);
    const x2 = to.column * 430 + (vertical ? 140 : forward ? 20 : 260);
    const y1 = from.row * 150 + (vertical ? down ? 110 : 30 : 70);
    const y2 = to.row * 150 + (vertical ? down ? 30 : 110 : 70);
    const group = svgElement('g', { class: 'diagram-edge' });
    group.append(svgElement('title', {}, `${from.title}: ${edge.label}: ${to.title}`));
    group.append(svgElement('path', { d: `M ${x1} ${y1} L ${x2} ${y2}`, 'marker-end': 'url(#diagram-arrow)' }));
    const label = svgElement('text', { x: (x1 + x2) / 2, y: (y1 + y2) / 2 - 12, class: 'diagram-edge-label', 'text-anchor': 'middle' });
    (edge.label.match(/.{1,23}/g) || ['']).forEach((line, index) => {
      label.append(svgElement('tspan', { x: (x1 + x2) / 2, dy: index ? 15 : 0 }, line));
    });
    group.append(label);
    svg.append(group);
    tracked.push({ element: group, steps: edge.steps });
  });
  model.nodes.forEach(node => {
    const group = svgElement('g', { class: 'diagram-node', transform: `translate(${node.column * 430 + 20} ${node.row * 150 + 30})` });
    group.append(svgElement('title', {}, `${node.title}: ${node.detail}`));
    group.append(svgElement('rect', { width: 240, height: 80, rx: 8 }));
    const title = svgElement('text', { x: 12, y: 23 });
    const titleLines = node.title.match(/.{1,28}/g) || [''];
    titleLines.forEach((line, index) => title.append(svgElement('tspan', { x: 12, dy: index ? 17 : 0 }, line)));
    group.append(title, svgElement('text', { x: 12, y: 66, class: 'diagram-detail' }, node.detail));
    svg.append(group);
    tracked.push({ element: group, steps: node.steps });
  });
  host.replaceChildren(svg);
  document.querySelector('#pattern-diagram-title').textContent = model.title;
  document.querySelector('#pattern-diagram-note').textContent = model.note;
  const body = document.querySelector('#diagram-connections');
  const rows = model.edges.map(edge => {
    const row = document.createElement('tr');
    const from = model.nodes.find(node => node.id === edge.from);
    const to = model.nodes.find(node => node.id === edge.to);
    [from.title, edge.label, to.title].forEach(value => {
      const cell = document.createElement('td');
      cell.textContent = value;
      row.append(cell);
    });
    body.append(row);
    tracked.push({ element: row, steps: edge.steps });
    return row;
  });
  body.replaceChildren(...rows);
  let currentIndex = 0;
  const highlight = index => {
    currentIndex = index;
    tracked.forEach(({ element, steps }) => {
      const active = steps.includes(index);
      element.classList.toggle('diagram-active', active);
      if (active) element.setAttribute('aria-current', 'step');
      else element.removeAttribute('aria-current');
    });
  };
  let zoom = 1;
  const setZoom = value => {
    zoom = Math.max(.2, Math.min(2, value));
    svg.setAttribute('width', String(width * zoom));
    svg.setAttribute('height', String(height * zoom));
    const output = document.querySelector('#diagram-zoom');
    if (output) output.textContent = `${Math.round(zoom * 100)}%`;
  };
  const fit = () => setZoom(Math.min(1, (host.clientWidth || width) / width));
  const bind = (id, action) => {
    const button = document.querySelector(`#${id}`);
    if (button) button.onclick = action;
  };
  bind('diagram-fit', fit);
  bind('diagram-zoom-in', () => setZoom(zoom + .2));
  bind('diagram-zoom-out', () => setZoom(zoom - .2));
  bind('diagram-reset', () => { setZoom(1); host.scrollLeft = host.scrollTop = 0; });
  setZoom(1);
  return highlight;
}
