import './styles/tokens.css';
import './styles/app.css';
import { getCount, increment } from './counter';

const SHRINK_FROM = 1000;

function show(el: HTMLElement): void {
  const value = getCount();
  const text = String(value);
  el.textContent = text;
  el.style.setProperty('--digits', String(text.length));
  el.toggleAttribute('data-shrunk', value >= SHRINK_FROM);
}

export function mount(): void {
  const count = document.querySelector<HTMLElement>('[data-testid="count"]');
  const button = document.querySelector<HTMLButtonElement>(
    '[data-testid="increment"]',
  );
  if (!count || !button) return;
  show(count);
  button.addEventListener('click', () => {
    increment();
    show(count);
  });
}

mount();
