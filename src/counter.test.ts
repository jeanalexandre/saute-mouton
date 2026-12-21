import { beforeEach, describe, expect, it } from 'vitest';
import { getCount, increment, resetCount } from './counter';

describe('counter', () => {
  beforeEach(() => resetCount());

  it('starts at 0', () => {
    expect(getCount()).toBe(0);
  });

  it('increments by one and returns the new value', () => {
    expect(increment()).toBe(1);
    expect(getCount()).toBe(1);
  });

  it('counts 20 rapid increments', () => {
    for (let i = 0; i < 20; i++) increment();
    expect(getCount()).toBe(20);
  });
});
