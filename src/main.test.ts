import { beforeEach, describe, expect, it } from 'vitest';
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

  it('names the button "Ajouter un mouton" and has no other button', () => {
    expect(document.querySelectorAll('button')).toHaveLength(1);
    expect(document.querySelector('button')?.getAttribute('aria-label')).toBe(
      'Ajouter un mouton',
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
