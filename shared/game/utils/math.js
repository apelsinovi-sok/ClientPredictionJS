export function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

export function normalizeMove(value) {
  if (value > 0) {
    return 1;
  }

  if (value < 0) {
    return -1;
  }

  return 0;
}
