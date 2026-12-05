// Legacy password helpers are intentionally not used for authentication.
// Seller and admin credentials are verified only by private database functions.
export function hashPassword(pw: string): string {
  return btoa(pw + '__wearza__');
}

export function verifyPassword(pw: string, hash: string): boolean {
  return hashPassword(pw) === hash;
}
