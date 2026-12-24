import {decimal, economics, money} from './engine.mjs';

const examples = document.querySelector('#example-cases');
const status = document.querySelector('#examples-status');

function element(tag, text, className) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  if (className) node.className = className;
  return node;
}

function renderCase(example) {
  const {people, minutes, days, realization, rate, monthly, setup} = example.value;
  const {annualHours, annualGross, firstYearNet} = economics(example.value);
  const article = element('article', undefined, 'panel');
  const title = element('h2', example.title, 'panel-band');
  title.id = example.id;
  article.setAttribute('aria-labelledby', title.id);
  const body = element('div', undefined, 'panel-body');
  const metrics = element('div', undefined, 'metric-grid');

  for (const [label, value] of [
    ['Annual hours recovered', decimal(annualHours)],
    ['Annual gross capacity value', money(annualGross)],
    ['First-year net capacity value', money(firstYearNet)]
  ]) {
    const metric = element('div', undefined, 'metric');
    metric.append(element('span', label), element('strong', value));
    metrics.append(metric);
  }

  body.append(
    element('p', example.problem),
    element('h3', 'Discovery'), element('p', example.discovery),
    element('h3', 'Distribution'), element('p', example.distribution),
    element('h3', 'Value assumptions'),
    element('p', `${people} people × ${minutes} minutes per day × ${days} days, with ${realization}% of the time recovered. The model values time at ${money(rate)} per hour and includes ${money(monthly)} per month and ${money(setup)} for setup.`),
    metrics,
    element('h3', 'Limitations'), element('p', example.limitation),
    element('h3', 'Next step'), element('p', example.nextStep)
  );
  article.append(title, body);
  return article;
}

try {
  const response = await fetch('/data/example-cases.json');
  if (!response.ok) throw new Error('Example data unavailable');
  const {cases} = await response.json();
  examples.replaceChildren(...cases.map(renderCase));
  status.textContent = '';
} catch {
  status.textContent = 'The examples could not load. Reload to try again, or use the assessment tools below.';
}
