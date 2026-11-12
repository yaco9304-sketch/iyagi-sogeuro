export const friendHostRecoveryVersion = 'friend-host-recovery-v1';
const alphabet = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
export const hostKeyPattern = /^[A-HJKMNP-Z2-9]{4}-[A-HJKMNP-Z2-9]{4}-[A-HJKMNP-Z2-9]{4}$/;
export function normalizeHostKey(value) {
  if (typeof value !== 'string' || value.length > 40) return null;
  const plain = value.toUpperCase().replace(/[\s-]/g, '');
  const key = `${plain.slice(0, 4)}-${plain.slice(4, 8)}-${plain.slice(8)}`;
  return hostKeyPattern.test(key) ? key : null;
}
export function newHostKey() {
  const chars = [];
  while (chars.length < 12) {
    const [value] = crypto.getRandomValues(new Uint8Array(1));
    if (value < Math.floor(256 / alphabet.length) * alphabet.length) chars.push(alphabet[value % alphabet.length]);
  }
  return `${chars.slice(0, 4).join('')}-${chars.slice(4, 8).join('')}-${chars.slice(8).join('')}`;
}
