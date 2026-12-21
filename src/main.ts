import './styles/tokens.css';
import './styles/app.css';
import { getCount, increment, resetCount } from './counter';

const SHRINK_FROM = 1000;
const SVG_NS = 'http://www.w3.org/2000/svg';
const CROSSING_MS = 1800;
const FADE_MS = 600;

function spawnSheep(stage: HTMLElement): void {
  const sheep = document.createElement('div');
  sheep.className = 'sheep';
  sheep.setAttribute('aria-hidden', 'true');
  const svg = document.createElementNS(SVG_NS, 'svg');
  const use = document.createElementNS(SVG_NS, 'use');
  use.setAttribute('href', '#sheep');
  svg.append(use);
  sheep.append(svg);
  stage.append(sheep);
  const reduced =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  setTimeout(() => sheep.remove(), reduced ? FADE_MS : CROSSING_MS);
}

function show(el: HTMLElement): void {
  const value = getCount();
  const text = String(value);
  el.textContent = text;
  el.style.setProperty('--digits', String(text.length));
  el.toggleAttribute('data-shrunk', value >= SHRINK_FROM);
}

let previous: AbortController | undefined;

export function mount(): void {
  const count = document.querySelector<HTMLElement>('[data-testid="count"]');
  const button = document.querySelector<HTMLButtonElement>(
    '[data-testid="increment"]',
  );
  const reset = document.querySelector<HTMLButtonElement>(
    '[data-testid="reset"]',
  );
  const stage = document.querySelector<HTMLElement>('.stage');
  if (!count || !button || !reset || !stage) return;
  previous?.abort();
  previous = new AbortController();
  const { signal } = previous;
  show(count);
  const add = (): void => {
    increment();
    show(count);
    spawnSheep(stage);
  };
  button.addEventListener('click', add, { signal });
  reset.addEventListener(
    'click',
    () => {
      resetCount();
      show(count);
    },
    { signal },
  );
  // Space adds a sheep wherever the focus is. Both keydown and keyup are
  // cancelled so a focused button never also fires its own click.
  document.addEventListener(
    'keydown',
    (event) => {
      if (event.key !== ' ') return;
      event.preventDefault();
      if (!event.repeat) add();
    },
    { signal },
  );
  document.addEventListener(
    'keyup',
    (event) => {
      if (event.key === ' ') event.preventDefault();
    },
    { signal },
  );
}

mount();
