let count = 0;

export function getCount(): number {
  return count;
}

export function increment(): number {
  count += 1;
  return count;
}

export function resetCount(): void {
  count = 0;
}
