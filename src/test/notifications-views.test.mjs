import assert from 'node:assert/strict';
import { steps, platforms } from '../main/resources/static/notifications-diagram.mjs';
import { storyboard, structure, workingFlow } from '../main/resources/static/notifications-views.mjs';

for (const pattern of ['notification-factory', 'notification-abstract-factory']) {
  for (const input of [{ type: 'email', platform: 'enterprise' }, { type: 'push', platform: 'government' }]) {
    const story = storyboard(pattern, input);
    const beats = steps(pattern, input);
    assert.equal(story.length, beats.length, `${pattern} story and steps align`);
    story.forEach(step => {
      assert.ok(step.caption.length > 20);
      assert.equal(step.nodes.length, 3);
      step.nodes.forEach(node => {
        assert.equal(typeof node.label, 'string');
        assert.equal(typeof node.detail, 'string');
      });
    });
    // Every beat points at a line in the Java snippet.
    assert.ok(beats.every(beat => typeof beat.match === 'string' && beat.match.length));
  }
}

// The selected family never leaks providers from another one.
for (const platform of platforms) {
  const story = storyboard('notification-abstract-factory', { platform: platform.id });
  const text = JSON.stringify(story);
  for (const other of platforms.filter(item => item !== platform)) {
    if (other.id === 'enterprise' && platform.id === 'enterprise') continue;
    const foreign = [other.email[0], other.sms[0], other.push[0]];
    foreign.forEach(name => assert.ok(!text.includes(name), `${platform.id} story must not mention ${name}`));
  }
  assert.ok(text.includes(platform.factory));
}

// Structure boxes describe the chosen factory and its three products.
const government = structure('notification-abstract-factory', { platform: 'government' });
const names = government.boxes.map(box => box.name);
assert.ok(names.includes('GovernmentNotificationFactory'));
['GovernmentEmailNotification', 'GovernmentSmsNotification', 'GovernmentPushNotification'].forEach(name => assert.ok(names.includes(name), `${name} box`));
assert.ok(!names.includes('SendGridEmailNotification'));
const stepCount = steps('notification-abstract-factory', { platform: 'government' }).length;
government.links.forEach(link => assert.ok(link.step >= 0 && link.step < stepCount, `link step ${link.step} in range`));
assert.ok(government.links.some(link => link.step === stepCount - 1));

// Simple factory structure marks alternatives without creating them.
const simple = structure('notification-factory', { type: 'sms' });
assert.ok(simple.boxes.some(box => box.name === 'SmsNotification' && box.role.startsWith('Selected')));
assert.equal(simple.boxes.filter(box => box.role.startsWith('Alternative')).length, 2);

// Data flow has one row per step and reflects the chosen platform.
const flow = workingFlow('notification-abstract-factory', { platform: 'government', to: 'clerk@gov.example', message: 'Renew' });
assert.equal(flow.length, stepCount);
assert.ok(flow.at(-1).transfer.includes('clerk@gov.example'));
assert.ok(flow.at(-1).transfer.includes('Renew'));

console.log('notifications-views.test.mjs passed');
