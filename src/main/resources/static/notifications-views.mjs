import { platformFor, productFor, platforms, products } from './notifications-diagram.mjs';

// Teaching snapshots, not a Java debugger. Values reflect the form inputs.
const node = (label, detail) => ({ label, detail: String(detail ?? '') });
const step = (caption, nodes, match) => ({ caption, nodes, match });
const box = (name, role, members) => ({ name, role, members });
const link = (from, relation, to, step) => ({ from, relation, to, step });
const row = (actor, action, transfer) => ({ actor, action, transfer });

export function storyboard(pattern, input) {
  const to = input.to || 'user@example.com';
  const message = input.message || 'Hello!';
  if (pattern === 'notification-factory') {
    const product = productFor(input.type);
    return [
      step('The client passes a type string to the factory. No concrete provider class is named.', [
        node('Your request', `type: ${product.type}`),
        node('NotificationSimpleFactory', 'One central selection method'),
        node('Notification product', 'Not created yet')
      ], 'Notification notification'),
      step(`The factory compares the string and selects the ${product.concrete} branch. Other branches do not run.`, [
        node('Your request', `type: ${product.type}`),
        node('NotificationSimpleFactory', `${product.concrete} branch selected`),
        node('Notification product', 'Ready to be created')
      ], 'NotificationSimpleFactory.create('),
      step(`${product.concrete} implements the shared Notification interface, so the caller can ignore its concrete class.`, [
        node('Notification product', `New ${product.concrete}`),
        node('Notification', 'send(to, message): String'),
        node('Caller', 'Holds a Notification reference')
      ], 'Notification notification'),
      step('The caller sends through the interface. The chosen product runs; no family is involved.', [
        node('Notification product', product.concrete),
        node('Message', `${to}\n${message}`),
        node('Result', 'send() returns the delivery text')
      ], 'notification.send(')
    ];
  }
  const platform = platformFor(input.platform);
  return [
    step(`The customer selects ${platform.name}. The client asks for a factory, not a provider class.`, [
      node('Customer choice', platform.name),
      node('Client', 'Needs one factory'),
      node('Concrete providers', 'Not selected yet')
    ], 'NotificationFactory factory'),
    step(`The client receives ${platform.factory} as a NotificationFactory reference.`, [
      node('Customer choice', platform.name),
      node('Factory', platform.factory),
      node('Client', 'Holds only NotificationFactory')
    ], 'new '),
    step(`createEmail() returns ${platform.email[0]} from this family.`, [
      node('Factory', platform.factory),
      node('Email product', platform.email[0]),
      node('Family guarantee', `${platform.name} email selected`)
    ], 'createEmail'),
    step(`createSms() returns ${platform.sms[0]} from the same family.`, [
      node('Factory', platform.factory),
      node('SMS product', platform.sms[0]),
      node('Family guarantee', 'Never a different platform')
    ], 'createSms'),
    step(`createPush() returns ${platform.push[0]}. All three products now share one platform.`, [
      node('Factory', platform.factory),
      node('Push product', platform.push[0]),
      node('Family guarantee', `${platform.name} family complete`)
    ], 'createPush'),
    step('The client sends all three. A new Partner environment means one more factory and three products; client code stays unchanged.', [
      node('Matching set', `${platform.email[0]}\n${platform.sms[0]}\n${platform.push[0]}`),
      node('Send call', `send("${to}", "${message}")`),
      node('Extension', 'PartnerNotificationFactory · new class only')
    ], 'stay in the')
  ];
}

export function structure(pattern, input) {
  if (pattern === 'notification-factory') {
    const product = productFor(input.type);
    return {
      boxes: [
        box('NotificationSimpleFactory', 'Class · central selection', ['static create(type): Notification', 'email / sms / push', 'unknown type: IllegalArgumentException']),
        box('Notification', 'Interface · common product contract', ['send(to, message): String']),
        ...products.map(item => box(item.concrete, item.type === product.type
          ? 'Selected concrete class'
          : 'Alternative concrete class · not created in this run', ['send(to, message): String']))
      ],
      links: [
        link('Caller', 'calls create(type) on', 'NotificationSimpleFactory', 0),
        link('NotificationSimpleFactory', 'creates the selected branch', product.concrete, 1),
        ...products.map(item => link(item.concrete, 'implements', 'Notification', 2)),
        link('Notification', 'dispatches send() to', product.concrete, 3)
      ]
    };
  }
  const platform = platformFor(input.platform);
  const others = platforms.filter(item => item !== platform);
  return {
    boxes: [
      box('NotificationFactory', 'Interface · one method per product', ['createEmail(): Notification', 'createSms(): Notification', 'createPush(): Notification', 'static sendMatchingSet(factory, to, message)']),
      box(platform.factory, 'Selected concrete factory', ['createEmail()', 'createSms()', 'createPush()']),
      box('Notification', 'Interface · family product contract', ['send(to, message): String']),
      box(platform.email[0], 'Selected family · Email', ['send(to, message): String']),
      box(platform.sms[0], 'Selected family · SMS', ['send(to, message): String']),
      box(platform.push[0], 'Selected family · Push', ['send(to, message): String']),
      ...others.map(item => box(item.factory, 'Alternative family · not selected', [item.email[0], item.sms[0], item.push[0]]))
    ],
    links: [
      link('Caller', 'chooses one family through', 'NotificationFactory', 0),
      link(platform.factory, 'implements', 'NotificationFactory', 1),
      link(platform.factory, 'createEmail() creates', platform.email[0], 2),
      link(platform.factory, 'createSms() creates', platform.sms[0], 3),
      link(platform.factory, 'createPush() creates', platform.push[0], 4),
      link(platform.email[0], 'implements', 'Notification', 2),
      link(platform.sms[0], 'implements', 'Notification', 3),
      link(platform.push[0], 'implements', 'Notification', 4),
      link('sendMatchingSet(factory)', 'creates and combines all three', 'Notification', 5)
    ]
  };
}

export function workingFlow(pattern, input) {
  const to = input.to || 'user@example.com';
  const message = input.message || 'Hello!';
  if (pattern === 'notification-factory') {
    const product = productFor(input.type);
    return [
      row('Caller to NotificationSimpleFactory', 'Pass the selected type string.', `type = ${product.type}\nNo product exists yet; concrete classes stay hidden.`),
      row('NotificationSimpleFactory branch selection', 'create(type) compares the central branches.', `Selected branch: ${product.concrete}; the other two do not run.`),
      row(`Selected branch to ${product.concrete}`, `Construct new ${product.concrete}().`, 'Returns the product through the Notification interface, not as its concrete type.'),
      row(`${product.concrete} to caller`, 'send(to, message) runs the selected implementation.', `Returns String: ${product.concrete} addressed to ${to} with "${message}".`)
    ];
  }
  const platform = platformFor(input.platform);
  return [
    row('Customer to client', `Select ${platform.name} as the environment.`, 'The client requests a NotificationFactory; no SendGrid/Twilio/Firebase reference enters client code.'),
    row('Client to factory', `Hold ${platform.factory} through NotificationFactory.`, 'One reference now selects the whole compatible family.'),
    row('Factory to caller', 'createEmail() creates the email product.', `Returns ${platform.email[0]} as Notification; send() returns its delivery text.`),
    row('Same factory to caller', 'createSms() creates the SMS product.', `Returns ${platform.sms[0]} as Notification. A different platform cannot appear here.`),
    row('Same factory to caller', 'createPush() creates the push product.', `Returns ${platform.push[0]} as Notification. All three products share one platform.`),
    row('Caller through the matching set', 'Send on all three products created by the same factory.', `Messages use recipient ${to} and body "${message}".\nAdding Partner means PartnerNotificationFactory plus Partner Email/SMS/Push; the client changes nothing.`)
  ];
}

export function renderStructure(model) {
  const boxes = document.querySelector('#structure-boxes');
  const links = document.querySelector('#structure-links');
  if (!boxes || !links) return () => {};
  boxes.replaceChildren(...model.boxes.map(data => {
    const item = document.createElement('li');
    const role = document.createElement('small');
    const name = document.createElement('strong');
    const members = document.createElement('code');
    role.textContent = data.role;
    name.textContent = data.name;
    members.textContent = data.members.join('\n');
    item.append(role, name, members);
    return item;
  }));
  const rows = model.links.map(data => {
    const item = document.createElement('li');
    const from = document.createElement('code');
    const relation = document.createElement('span');
    const to = document.createElement('code');
    from.textContent = data.from;
    relation.textContent = data.relation;
    to.textContent = data.to;
    item.append(from, relation, to);
    return { item, data };
  });
  links.replaceChildren(...rows.map(entry => entry.item));
  return index => rows.forEach(({ item, data }) => {
    const active = data.step === index;
    item.classList.toggle('structure-active', active);
    if (active) item.setAttribute('aria-current', 'step');
    else item.removeAttribute('aria-current');
  });
}

export function renderFlow(rows) {
  const list = document.querySelector('#data-flow');
  if (!list) return () => {};
  const items = rows.map((data, index) => {
    const item = document.createElement('li');
    const actor = document.createElement('strong');
    const action = document.createElement('code');
    const transfer = document.createElement('span');
    const state = document.createElement('span');
    actor.textContent = data.actor;
    action.textContent = data.action;
    transfer.textContent = data.transfer;
    state.className = 'flow-state';
    item.append(actor, action, transfer, state);
    return { item, state, index };
  });
  list.replaceChildren(...items.map(entry => entry.item));
  return index => items.forEach(entry => {
    const active = entry.index === index;
    entry.state.textContent = active ? 'Current step' : entry.index < index ? 'Earlier step' : 'Upcoming step';
    if (active) entry.item.setAttribute('aria-current', 'step');
    else entry.item.removeAttribute('aria-current');
  });
}
