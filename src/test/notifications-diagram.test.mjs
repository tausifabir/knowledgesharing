import assert from 'node:assert/strict';
import { snippet, steps, diagram, platformFor, productFor, platforms, products } from '../main/resources/static/notifications-diagram.mjs';

// Every platform family must be complete and stay together.
for (const platform of platforms) {
  assert.match(platform.email[0], /Email/);
  assert.match(platform.sms[0], /Sms/);
  assert.match(platform.push[0], /Push/);
  assert.ok(platform.email[1] && platform.sms[1] && platform.push[1]);
}
assert.deepEqual(platforms.map(p => p.id), ['enterprise', 'government', 'internal', 'partner']);
assert.equal(platformFor('unknown').id, 'enterprise');
assert.equal(productFor('sms').concrete, 'SmsNotification');

// Simple Factory snippet names the selected product and never mixes families.
const email = snippet('notification-factory', { type: 'email', to: 'a@b.com', message: 'Hi' });
assert.match(email, /NotificationSimpleFactory\.create\("email"\)/);
assert.match(email, /a@b\.com/);
const gov = snippet('notification-abstract-factory', { platform: 'government' });
assert.match(gov, /GovernmentNotificationFactory/);
assert.doesNotMatch(gov, /SendGrid|Twilio|Firebase/);

// Steps and diagrams reflect the selected platform only.
const govSteps = steps('notification-abstract-factory', { platform: 'government' });
assert.equal(govSteps.length, 6);
assert.ok(govSteps.every(step => !/SendGrid|Twilio|Firebase/.test(step.caption)));
const partner = diagram('notification-abstract-factory', { platform: 'partner' });
assert.equal(partner.nodes.find(node => node.id === 'email').title, 'PartnerEmailNotification');
assert.equal(partner.nodes.find(node => node.id === 'sms').title, 'PartnerSmsNotification');
assert.equal(partner.nodes.find(node => node.id === 'push').title, 'PartnerPushNotification');
assert.equal(partner.edges.length, 5);

// Simple factory diagram marks exactly one selected branch.
const simple = diagram('notification-factory', { type: 'push' });
const selected = simple.edges.filter(edge => edge.label === 'selected');
assert.equal(selected.length, 1);
assert.equal(selected[0].to, 'push');
assert.equal(products.length, 3);

// No raw HTML injection surface: captions are plain strings.
assert.equal(typeof steps('notification-factory', { type: 'email' })[0].caption, 'string');

console.log('notifications-diagram.test.mjs passed');
