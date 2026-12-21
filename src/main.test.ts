import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import indexHtml from '../index.html?raw';
import appCss from './styles/app.css?inline';
import tokensCss from './styles/tokens.css?inline';
import { resetCount } from './counter';
import { mount } from './main';

function setup(): { count: HTMLElement; button: HTMLButtonElement } {
  document.body.innerHTML =
    indexHtml.match(/<body>([\s\S]*)<\/body>/)?.[1] ?? '';
  resetCount();
  mount();
  return {
    count: document.querySelector<HTMLElement>('[data-testid="count"]')!,
    button: document.querySelector<HTMLButtonElement>('button')!,
  };
}

describe('Counter screen', () => {
  beforeEach(() => setup());

  it('shows 0 initially', () => {
    expect(document.querySelector('[data-testid="count"]')?.textContent).toBe(
      '0',
    );
  });

  it('updates the number on each click, immediately', () => {
    const { count, button } = setup();
    button.click();
    expect(count.textContent).toBe('1');
    for (let i = 0; i < 19; i++) button.click();
    expect(count.textContent).toBe('20');
  });

  it('has the + button named "Ajouter un mouton" and a reset button', () => {
    expect(document.querySelectorAll('button')).toHaveLength(2);
    expect(document.querySelector('button')?.getAttribute('aria-label')).toBe(
      'Ajouter un mouton',
    );
    expect(
      document.querySelector('[data-testid="reset"]')?.textContent?.trim(),
    ).toBe('Remettre à zéro');
  });

  it('shows the keyboard hint under the buttons', () => {
    expect(document.querySelector('.hint')?.textContent).toBe(
      'Espace ajoute un mouton',
    );
  });

  it('announces the number politely', () => {
    const count = document.querySelector('[data-testid="count"]');
    expect(count?.getAttribute('role')).toBe('status');
    expect(count?.getAttribute('aria-live')).toBe('polite');
    expect(count?.getAttribute('aria-atomic')).toBe('true');
  });

  it('flags numbers of 1000 and more so the CSS shrinks them', () => {
    const { count, button } = setup();
    for (let i = 0; i < 999; i++) button.click();
    expect(count.hasAttribute('data-shrunk')).toBe(false);
    button.click();
    expect(count.textContent).toBe('1000');
    expect(count.hasAttribute('data-shrunk')).toBe(true);
    expect(count.style.getPropertyValue('--digits')).toBe('4');
  });
});

const sheepCount = (): number => document.querySelectorAll('.sheep').length;
const key = (type: string, init: KeyboardEventInit = {}): KeyboardEvent => {
  const event = new KeyboardEvent(type, {
    key: ' ',
    bubbles: true,
    cancelable: true,
    ...init,
  });
  (document.activeElement ?? document.body).dispatchEvent(event);
  return event;
};

describe('sheep', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('launches one hidden, non-clickable sheep per increment, removed after 1.8 s', () => {
    const { button } = setup();
    button.click();
    button.click();
    button.click();
    expect(sheepCount()).toBe(3);
    const sheep = document.querySelector('.sheep')!;
    expect(sheep.getAttribute('aria-hidden')).toBe('true');
    expect(sheep.querySelector('use')?.getAttribute('href')).toBe('#sheep');
    vi.advanceTimersByTime(1799);
    expect(sheepCount()).toBe(3);
    vi.advanceTimersByTime(1);
    expect(sheepCount()).toBe(0);
  });

  it('counts 30 increments in 5 s without waiting, then leaves no sheep', () => {
    const { count, button } = setup();
    for (let i = 0; i < 30; i++) {
      button.click();
      vi.advanceTimersByTime(166);
    }
    expect(count.textContent).toBe('30');
    vi.advanceTimersByTime(1800);
    expect(sheepCount()).toBe(0);
  });

  it('removes the sheep after 0.6 s with reduced motion', () => {
    vi.stubGlobal('matchMedia', (q: string) => ({
      matches: q.includes('reduce'),
    }));
    const { button } = setup();
    button.click();
    vi.advanceTimersByTime(600);
    expect(sheepCount()).toBe(0);
    vi.unstubAllGlobals();
  });
});

describe('reset', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('shows 0 at once and lets sheep in flight finish', () => {
    const { count, button } = setup();
    button.click();
    button.click();
    document.querySelector<HTMLButtonElement>('[data-testid="reset"]')!.click();
    expect(count.textContent).toBe('0');
    expect(count.hasAttribute('data-shrunk')).toBe(false);
    expect(sheepCount()).toBe(2);
    vi.advanceTimersByTime(1800);
    expect(sheepCount()).toBe(0);
  });
});

describe('Space key', () => {
  it('adds one sheep per press, wherever the focus is', () => {
    const { count } = setup();
    expect(key('keydown').defaultPrevented).toBe(true);
    key('keyup');
    expect(count.textContent).toBe('1');
  });

  it('does not double-count with + focused and cancels its click', () => {
    const { count, button } = setup();
    button.focus();
    const down = key('keydown');
    const up = key('keyup');
    expect(count.textContent).toBe('1');
    expect(down.defaultPrevented && up.defaultPrevented).toBe(true);
  });

  it('does not reset when Reset is focused', () => {
    const { count } = setup();
    const reset = document.querySelector<HTMLButtonElement>(
      '[data-testid="reset"]',
    )!;
    reset.focus();
    key('keydown');
    key('keyup');
    expect(count.textContent).toBe('1');
  });

  it('ignores key repeat', () => {
    const { count } = setup();
    key('keydown');
    key('keydown', { repeat: true });
    key('keydown', { repeat: true });
    expect(count.textContent).toBe('1');
  });
});

describe('static sources', () => {
  it('reads non-empty stylesheets', () => {
    expect(appCss).toContain('.stage');
    expect(tokensCss.length).toBeGreaterThan(0);
  });

  const colorValue =
    /#[0-9a-fA-F]{3,8}\b|\b(?:rgb|hsl|hwb|lab|lch|oklab|oklch|color)a?\(/;

  it('defines the 9 tokens as custom properties', () => {
    for (const t of [
      'surface',
      'ground',
      'ink',
      'muted',
      'brand',
      'on-brand',
      'border',
      'sheep-wool',
      'sheep-skin',
    ]) {
      expect(tokensCss).toContain(`--${t}:`);
    }
  });

  it('uses no direct color outside tokens.css', () => {
    expect(appCss).not.toMatch(colorValue);
    expect(appCss).not.toMatch(
      /:\s*(?:white|black|red|green|blue|gray|grey)\b/i,
    );
  });

  it('has no inline script, inline style or external resource in index.html', () => {
    expect(indexHtml).not.toMatch(/<script(?![^>]*\bsrc=)/i);
    expect(indexHtml).not.toMatch(/<style/i);
    expect(indexHtml).not.toMatch(/\sstyle=/i);
    expect(indexHtml).not.toMatch(/\son[a-z]+=/i);
    expect(indexHtml).not.toMatch(/(?:src|href)="(?:https?:)?\/\//i);
    expect(appCss + tokensCss).not.toMatch(/url\(|@import/);
  });
});
