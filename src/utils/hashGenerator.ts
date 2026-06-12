export function generateHash(length: number = 7): string {
  const chars = '0123456789abcdef';
  let hash = '';
  for (let i = 0; i < length; i++) hash += chars[Math.floor(Math.random() * 16)];
  return hash;
}
