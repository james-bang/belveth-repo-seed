export const permissionSkip = process.platform === 'linux' && process.getuid?.() !== 0
  ? false : 'uncovered: permission checks require non-root Linux';
