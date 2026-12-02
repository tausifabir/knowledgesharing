const platforms = [
  { id: 'enterprise', name: 'Enterprise', factory: 'EnterpriseNotificationFactory',
    email: ['SendGridEmailNotification', 'SendGrid'], sms: ['TwilioSmsNotification', 'Twilio'], push: ['FirebasePushNotification', 'Firebase'] },
  { id: 'government', name: 'Government', factory: 'GovernmentNotificationFactory',
    email: ['GovernmentEmailNotification', 'Gov Email Gateway'], sms: ['GovernmentSmsNotification', 'Gov SMS Gateway'], push: ['GovernmentPushNotification', 'Gov Push Gateway'] },
  { id: 'internal', name: 'Internal', factory: 'InternalNotificationFactory',
    email: ['InternalEmailNotification', 'Internal Mail Server'], sms: ['InternalSmsNotification', 'Internal SMS Server'], push: ['InternalPushNotification', 'Internal Push Server'] },
  { id: 'partner', name: 'Partner', factory: 'PartnerNotificationFactory',
    email: ['PartnerEmailNotification', 'Partner'], sms: ['PartnerSmsNotification', 'Partner'], push: ['PartnerPushNotification', 'Partner'] }
];

const products = [
  { type: 'email', name: 'Email', concrete: 'EmailNotification' },
  { type: 'sms', name: 'SMS', concrete: 'SmsNotification' },
  { type: 'push', name: 'Push', concrete: 'PushNotification' }
];

export function platformFor(id) {
  return platforms.find(platform => platform.id === id) || platforms[0];
}

export function productFor(type) {
  return products.find(product => product.type === type) || products[0];
}

export { platforms, products };

// Plain-text code preview. Mirrors the Java classes under notification/.
export function snippet(pattern, input) {
  const platform = platformFor(input.platform);
  if (pattern === 'notification-factory') {
    const product = productFor(input.type);
    return `// One type string selects one product.
Notification notification =
    NotificationSimpleFactory.create("${product.type}");
notification.send("${input.to ?? 'user@example.com'}", "${input.message ?? 'Hello!'}");`;
  }
  return `// The platform selects one compatible family.
NotificationFactory factory =
    new ${platform.factory}();

Notification email = factory.createEmail();
Notification sms   = factory.createSms();
Notification push  = factory.createPush();
// All three stay in the ${platform.name} family.`;
}

export function steps(pattern, input) {
  const to = input.to || 'user@example.com';
  const message = input.message || 'Hello!';
  if (pattern === 'notification-factory') {
    const product = productFor(input.type);
    return [
      { caption: `The client passes "${product.type}" to the factory. It never calls new ${product.concrete}().`,
        active: ['caller', 'factory'], match: 'Notification notification' },
      { caption: `NotificationSimpleFactory compares the string and chooses ${product.concrete}.`,
        active: ['factory', product.type], match: 'NotificationSimpleFactory.create(' },
      { caption: `${product.concrete} implements the Notification interface shared by all three products.`,
        active: [product.type, 'contract'], match: 'Notification notification' },
      { caption: `send("${to}", "${message}") is dispatched through the Notification reference.`,
        active: ['contract'], match: 'notification.send(' }
    ];
  }
  const platform = platformFor(input.platform);
  return [
    { caption: `The customer picks "${platform.name}". The client asks only for a NotificationFactory.`,
      active: ['caller', 'contract'], match: 'NotificationFactory factory' },
    { caption: `The client receives ${platform.factory}; no concrete provider class appears in client code.`,
      active: ['contract', 'factory'], match: 'new ' },
    { caption: `createEmail() returns ${platform.email[0]} from the same family.`,
      active: ['factory', 'email'], match: 'createEmail' },
    { caption: `createSms() returns ${platform.sms[0]}; mixing with another platform is structurally impossible.`,
      active: ['factory', 'sms'], match: 'createSms' },
    { caption: `createPush() returns ${platform.push[0]}. All three products came from one factory.`,
      active: ['factory', 'push'], match: 'createPush' },
    { caption: `send("${to}", "${message}") runs on the matching family. Adding Partner means one new factory and three products — client unchanged.`,
      active: ['email', 'sms', 'push'], match: 'stay in the' }
  ];
}

export function diagram(pattern, input) {
  const platform = platformFor(input.platform);
  const nodes = [];
  const edges = [];
  const add = (id, title, detail, column, row) => nodes.push({ id, title, detail, column, row });
  const link = (from, to, label) => edges.push({ from, to, label });

  if (pattern === 'notification-factory') {
    const product = productFor(input.type);
    add('caller', 'Client', `type: ${product.type}`, 0, 1);
    add('factory', 'NotificationSimpleFactory', 'static create(type)', 1, 1);
    products.forEach((item, index) => add(item.type, item.concrete, item.type, 2, index));
    add('contract', 'Notification', 'send(to, message)', 3, 1);
    link('caller', 'factory', 'create(type)');
    products.forEach(item => link('factory', item.type, item.type === product.type ? 'selected' : 'alternative'));
    products.forEach(item => link(item.type, 'contract', 'implements'));
    return { title: `Simple Factory · ${product.concrete} selected`, nodes, edges };
  }

  add('caller', 'Client', `platform: ${platform.name}`, 0, 1);
  add('contract', 'NotificationFactory', 'Email + SMS + Push', 1, 1);
  add('factory', platform.factory, 'implements family', 2, 1);
  add('email', platform.email[0], platform.email[1], 3, 0);
  add('sms', platform.sms[0], platform.sms[1], 3, 1);
  add('push', platform.push[0], platform.push[1], 3, 2);
  link('caller', 'contract', 'chooses factory');
  link('contract', 'factory', 'one family');
  link('factory', 'email', 'createEmail()');
  link('factory', 'sms', 'createSms()');
  link('factory', 'push', 'createPush()');
  return { title: `Abstract Factory · ${platform.name} family`, nodes, edges };
}

export function renderDiagram(pattern, input, activeIds) {  const host = document.querySelector('#notification-diagram');
  if (!host) return;
  const model = diagram(pattern, input);
  const svgNS = 'http://www.w3.org/2000/svg';
  const el = (tag, attributes = {}, text) => {
    const node = document.createElementNS(svgNS, tag);
    Object.entries(attributes).forEach(([key, value]) => node.setAttribute(key, String(value)));
    if (text !== undefined) node.textContent = text;
    return node;
  };
  const columns = Math.max(...model.nodes.map(node => node.column)) + 1;
  const rows = Math.max(...model.nodes.map(node => node.row)) + 1;
  const COLUMN = 175;
  const ROW = 120;
  const NODE = 151;
  const width = columns * COLUMN;
  const height = rows * ROW + 40;
  const svg = el('svg', { viewBox: `0 0 ${width} ${height}`, role: 'img', width, height });
  svg.append(el('title', {}, model.title));
  // Split CamelCase names into at most two lines so nothing is lost to truncation.
  const wrapTitle = title => {
    const words = title.match(/[A-Z]+(?![a-z])|[A-Z][a-z0-9]*|[a-z0-9]+/g) || [title];
    const lines = [];
    for (const word of words) {
      const last = lines.length - 1;
      if (last >= 0 && (lines[last] + word).length <= 17) lines[last] += word;
      else lines.push(word);
    }
    return lines.slice(0, 2);
  };
  const defs = el('defs');
  const marker = el('marker', { id: 'notification-arrow', viewBox: '0 0 10 10', refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: 'auto-start-reverse' });
  marker.append(el('path', { d: 'M 0 0 L 10 5 L 0 10 z', fill: 'currentColor' }));
  defs.append(marker);
  svg.append(defs);

  model.edges.forEach(edge => {
    const from = model.nodes.find(node => node.id === edge.from);
    const to = model.nodes.find(node => node.id === edge.to);
    if (!from || !to) return;
    const forward = to.column > from.column;
    const x1 = from.column * COLUMN + (forward ? NODE + 12 : 12);
    const x2 = to.column * COLUMN + (forward ? 12 : NODE + 12);
    const y1 = from.row * ROW + 54;
    const y2 = to.row * ROW + 54;
    const group = el('g', { class: 'diagram-edge' });
    const current = activeIds.has(edge.from) && activeIds.has(edge.to);
    if (current) group.classList.add('diagram-active');
    group.append(el('title', {}, `${from.title} → ${edge.label} → ${to.title}`));
    group.append(el('path', { d: `M ${x1} ${y1} L ${x2} ${y2}`, 'marker-end': 'url(#notification-arrow)' }));
    svg.append(group);
  });

  model.nodes.forEach(node => {
    const current = activeIds.has(node.id);
    const group = el('g', { class: `diagram-node${current ? ' diagram-active' : ''}`, transform: `translate(${node.column * COLUMN + 10} ${node.row * ROW + 12})` });
    group.append(el('title', {}, `${node.title}: ${node.detail}`));
    group.append(el('rect', { width: NODE, height: 84, rx: 9 }));
    wrapTitle(node.title).forEach((line, index) => {
      group.append(el('text', { x: 12, y: 22 + index * 16 }, line));
    });
    group.append(el('text', { x: 12, y: 70, class: 'diagram-detail' }, node.detail.length > 22 ? `${node.detail.slice(0, 21)}…` : node.detail));
    svg.append(group);
  });
  host.replaceChildren(svg);
}
