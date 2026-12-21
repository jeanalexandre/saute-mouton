import { describe, expect, it } from 'vitest';
import { render } from './greeting';

describe('render', () => {
  it('writes "Hello world" into the given element', () => {
    const root = document.createElement('main');
    render(root);
    expect(root.textContent).toBe('Hello world');
  });
});
