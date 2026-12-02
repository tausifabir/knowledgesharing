import { snippet, steps, diagram, renderDiagram, platformFor, productFor, platforms, products } from './notifications-diagram.mjs';
import { storyboard, structure, renderStructure, workingFlow, renderFlow } from './notifications-views.mjs';

const examples = [
  {
    id: 'notification-factory',
    name: 'Notification Factory',
    tagline: 'One type string, one notification object.',
    description: 'The client sends email, sms, or push. NotificationSimpleFactory returns the matching Notification without exposing concrete classes.',
    fields: [['type', 'Notification type', products.map(product => product.type)]],
    endpoint: '/api/patterns/notification-factory'
  },
  {
    id: 'notification-abstract-factory',
    name: 'Notification Abstract Factory',
    tagline: 'One platform, one compatible family.',
    description: 'Enterprise, Government, Internal, and Partner each supply Email + SMS + Push. The client holds one factory, so mixing platforms is impossible.',
    fields: [['platform', 'Customer platform', platforms.map(platform => platform.id)]],
    endpoint: '/api/patterns/notification-abstract-factory'
  }
];

const form = document.querySelector('#demo-form');
const fields = document.querySelector('#fields');
const output = document.querySelector('#output');
const status = document.querySelector('#status');
const runButton = document.querySelector('#run');
const code = document.querySelector('#code');
const caption = document.querySelector('#animation-caption');
const stepLabel = document.querySelector('#animation-step');
const progress = document.querySelector('#animation-progress');
const scene = document.querySelector('#object-scene');
const play = document.querySelector('#animation-play');
const previous = document.querySelector('#animation-previous');
const next = document.querySelector('#animation-next');
const tabs = [...document.querySelectorAll('[role="tab"][data-view]')];

let selected;
let stepIndex = 0;
let request;
let beats = [];
let story = [];
let cards = [];
let highlightStructure = () => {};
let highlightFlow = () => {};

function currentInput() {
  return Object.fromEntries(new FormData(form));
}

function message(text) {
  const paragraph = document.createElement('p');
  paragraph.textContent = text;
  output.replaceChildren(paragraph);
}

function clearResult() {
  status.textContent = 'Ready to run';
  status.dataset.error = 'false';
  message('Run the example to see output from the Java controller.');
}

function renderCode(input) {
  const lines = snippet(selected.id, input).split('\n');
  code.replaceChildren(...lines.map((line, index) => {
    const span = document.createElement('span');
    span.className = 'code-line';
    span.dataset.line = String(index + 1);
    span.textContent = line || ' ';
    return span;
  }));
}

function selectView(tab) {
  stopPlayback();
  tabs.forEach(button => {
    const active = button === tab;
    button.setAttribute('aria-selected', String(active));
    button.tabIndex = active ? 0 : -1;
    document.querySelector(`#${button.getAttribute('aria-controls')}`).hidden = !active;
  });
}

tabs.forEach((tab, position) => {
  tab.addEventListener('click', () => selectView(tab));
  tab.addEventListener('keydown', event => {
    let target;
    if (event.key === 'ArrowRight') target = tabs[(position + 1) % tabs.length];
    if (event.key === 'ArrowLeft') target = tabs[(position + tabs.length - 1) % tabs.length];
    if (event.key === 'Home') target = tabs[0];
    if (event.key === 'End') target = tabs.at(-1);
    if (!target) return;
    event.preventDefault();
    selectView(target);
    target.focus();
  });
});

function buildScene() {
  const width = Math.max(...story.map(step => step.nodes.length));
  cards = Array.from({ length: width }, (_, position) => {
    const item = document.createElement('li');
    const content = document.createElement('div');
    content.className = 'object-content';
    const title = document.createElement('strong');
    const value = document.createElement('span');
    content.append(title, value);
    const sizing = document.createElement('div');
    sizing.className = 'object-sizing';
    sizing.setAttribute('aria-hidden', 'true');
    story.forEach(step => {
      const data = step.nodes[position];
      if (!data) return;
      const sample = document.createElement('div');
      const heading = document.createElement('strong');
      const detail = document.createElement('span');
      heading.textContent = data.label;
      detail.textContent = data.detail;
      sample.append(heading, detail);
      sizing.append(sample);
    });
    item.append(content, sizing);
    return { item, title, value };
  });
  scene.replaceChildren(...cards.map(card => card.item));
}

function updateScene(index) {
  cards.forEach((card, position) => {
    const data = story[index].nodes[position];
    const visible = Boolean(data);
    card.item.classList.toggle('object-inactive', !visible);
    card.item.setAttribute('aria-hidden', String(!visible));
    if (!visible) return;
    const changed = card.title.textContent !== '' && (card.title.textContent !== data.label || card.value.textContent !== data.detail);
    card.item.classList.toggle('object-changed', changed);
    card.title.textContent = data.label;
    card.value.textContent = data.detail;
  });
}

function renderStep() {
  const total = beats.length;
  const safe = Math.min(stepIndex, total - 1);
  stepIndex = safe;
  const current = beats[safe];
  caption.textContent = current.caption;
  stepLabel.textContent = `Step ${safe + 1} of ${total}`;
  progress.max = total;
  progress.value = safe + 1;
  updateScene(safe);
  highlightStructure(safe);
  highlightFlow(safe);
  renderDiagram(selected.id, currentInput(), new Set(current.active));
  const lines = [...code.children];
  lines.forEach(line => {
    line.classList.remove('code-active');
    line.removeAttribute('aria-current');
  });
  const active = lines.find(line => line.textContent.includes(current.match));
  active?.classList.add('code-active');
  active?.setAttribute('aria-current', 'step');
  previous.disabled = safe === 0;
  next.disabled = safe === total - 1;
  if (next.disabled) stopPlayback();
}

function updatePreview() {
  const input = currentInput();
  beats = steps(selected.id, input);
  story = storyboard(selected.id, input);
  renderCode(input);
  buildScene();
  highlightStructure = renderStructure(structure(selected.id, input));
  highlightFlow = renderFlow(workingFlow(selected.id, input));
  const model = diagram(selected.id, input);
  document.querySelector('#pattern-diagram-title').textContent = model.title;
  document.querySelector('#pattern-diagram-note').textContent = selected.id === 'notification-factory'
    ? 'Only the selected branch is constructed. All three products implement the same Notification interface.'
    : 'Every product comes from the one factory chosen for this platform, so an Enterprise Email can never be paired with a Government SMS.';
  renderStep();
}

function stopPlayback() {
  clearInterval(play.timer);
  play.setAttribute('aria-pressed', 'false');
  play.textContent = 'Play';
}

function selectExample(example) {
  request?.abort();
  request = null;
  stopPlayback();
  runButton.disabled = false;
  selected = example;
  stepIndex = 0;
  document.querySelectorAll('nav button').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.id === example.id)));
  for (const [selector, value] of [['#title', example.name], ['#description', example.description], ['#tagline', example.tagline], ['#endpoint', example.endpoint]]) {
    document.querySelector(selector).textContent = value;
  }
  fields.replaceChildren();
  for (const [name, labelText, initial] of example.fields) {
    const wrapper = document.createElement('div');
    wrapper.className = 'field';
    const label = document.createElement('label');
    label.htmlFor = name;
    label.textContent = labelText;
    const select = document.createElement('select');
    select.id = select.name = name;
    initial.forEach(value => select.add(new Option(value[0].toUpperCase() + value.slice(1), value)));
    wrapper.append(label, select);
    fields.append(wrapper);
  }
  const toField = document.createElement('div');
  toField.className = 'field';
  const toLabel = document.createElement('label');
  toLabel.htmlFor = 'to';
  toLabel.textContent = 'Recipient';
  const toInput = document.createElement('input');
  toInput.id = toInput.name = 'to';
  toInput.defaultValue = 'user@example.com';
  toInput.maxLength = 500;
  toField.append(toLabel, toInput);
  const messageField = document.createElement('div');
  messageField.className = 'field';
  const messageLabel = document.createElement('label');
  messageLabel.htmlFor = 'message';
  messageLabel.textContent = 'Message';
  const messageInput = document.createElement('input');
  messageInput.id = messageInput.name = 'message';
  messageInput.defaultValue = 'Hello!';
  messageInput.maxLength = 500;
  messageField.append(messageLabel, messageInput);
  fields.append(toField, messageField);
  selectView(tabs[0]);
  updatePreview();
  clearResult();
}

examples.forEach((example, index) => {
  const button = document.createElement('button');
  button.type = 'button';
  button.dataset.id = example.id;
  const number = document.createElement('span');
  number.textContent = String(index + 1).padStart(2, '0');
  number.setAttribute('aria-hidden', 'true');
  button.append(number, example.name);
  button.addEventListener('click', () => {
    history.replaceState(null, '', `#${example.id}`);
    selectExample(example);
  });
  document.querySelector('#patterns').append(button);
});

form.addEventListener('input', () => {
  request?.abort();
  request = null;
  stopPlayback();
  runButton.disabled = false;
  stepIndex = 0;
  updatePreview();
  clearResult();
});
form.addEventListener('change', () => {
  request?.abort();
  request = null;
  stopPlayback();
  runButton.disabled = false;
  stepIndex = 0;
  updatePreview();
  clearResult();
});
form.addEventListener('reset', () => {
  request?.abort();
  request = null;
  stopPlayback();
  runButton.disabled = false;
  stepIndex = 0;
  setTimeout(() => { updatePreview(); clearResult(); }, 0);
});

previous.addEventListener('click', () => {
  stopPlayback();
  stepIndex = Math.max(0, stepIndex - 1);
  renderStep();
});
next.addEventListener('click', () => {
  stopPlayback();
  stepIndex = Math.min(beats.length - 1, stepIndex + 1);
  renderStep();
});
document.querySelector('#animation-restart').addEventListener('click', () => {
  stopPlayback();
  stepIndex = 0;
  renderStep();
});
play.addEventListener('click', () => {
  const playing = play.getAttribute('aria-pressed') === 'true';
  if (playing) {
    stopPlayback();
    return;
  }
  if (stepIndex === beats.length - 1) {
    stepIndex = 0;
    renderStep();
  }
  play.setAttribute('aria-pressed', 'true');
  play.textContent = 'Pause';
  const pace = Number(document.querySelector('#animation-pace').value);
  play.timer = setInterval(() => {
    if (stepIndex >= beats.length - 1) {
      stopPlayback();
      return;
    }
    stepIndex += 1;
    renderStep();
  }, [6500, 9000, 12000].includes(pace) ? pace : 9000);
});
document.querySelector('#animation-pace').addEventListener('change', stopPlayback);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) stopPlayback();
});

form.addEventListener('submit', async event => {
  event.preventDefault();
  const input = currentInput();
  request?.abort();
  const current = new AbortController();
  request = current;
  runButton.disabled = true;
  status.textContent = 'Running…';
  status.dataset.error = 'false';
  output.replaceChildren();
  try {
    const response = await fetch(selected.endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input),
      signal: current.signal
    });
    if (!response.ok) {
      const error = await response.json().catch(() => ({}));
      throw new Error(error.message || `Request failed (${response.status}).`);
    }
    const result = await response.json();
    if (request !== current) return;
    const list = document.createElement('dl');
    for (const [label, value] of Object.entries(result.output)) {
      const term = document.createElement('dt');
      const detail = document.createElement('dd');
      term.textContent = label;
      detail.textContent = String(value);
      list.append(term, detail);
    }
    const explanation = document.createElement('p');
    explanation.textContent = result.explanation;
    output.append(list, explanation);
    status.textContent = 'Completed · Java output';
  } catch (error) {
    if (request !== current || error.name === 'AbortError') return;
    status.textContent = 'Run failed';
    status.dataset.error = 'true';
    message(error instanceof TypeError ? 'Cannot reach server. Check that Spring Boot is running, then retry.' : error.message);
  } finally {
    if (request === current) {
      request = null;
      runButton.disabled = false;
    }
  }
});

const requested = examples.find(example => `#${example.id}` === location.hash) || examples[0];
selectExample(requested);
