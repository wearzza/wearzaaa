import { supabase, type Seller } from './supabase';

export type SessionKind = 'seller' | 'admin';
interface StoredSession { token: string; kind: SessionKind }
const SESSION_KEY = 'wearza_private_session';

export function readSession(): StoredSession | null {
  try {
    const value = JSON.parse(localStorage.getItem(SESSION_KEY) || 'null');
    if (!value || typeof value.token !== 'string' || !/^[a-f0-9]{64}$/.test(value.token) || !['seller', 'admin'].includes(value.kind)) return null;
    return value as StoredSession;
  } catch { return null; }
}

export function storeSession(token: string, kind: SessionKind) {
  localStorage.setItem(SESSION_KEY, JSON.stringify({ token, kind } satisfies StoredSession));
}

export function clearSession() {
  localStorage.removeItem(SESSION_KEY);
  localStorage.removeItem('wearza_admin');
}

export async function sellerLogin(email: string, password: string) {
  const { data, error } = await supabase.rpc('wearza_seller_login', { _email: email, _password: password });
  if (error) throw new Error('Could not sign in. Please try again.');
  const result = data as { token?: string; seller?: Seller; error?: string } | null;
  if (!result?.token || !result.seller) throw new Error(result?.error || 'Invalid email or password');
  storeSession(result.token, 'seller');
  return result.seller;
}

export async function sellerSignup(profile: Record<string, unknown>, password: string) {
  const { data, error } = await supabase.rpc('wearza_signup_seller', { _profile: profile, _password: password });
  if (error) throw new Error(error.message || 'Could not create the account. Please try again.');
  const result = data as { token?: string; seller?: Seller; error?: string } | null;
  if (!result?.token || !result.seller) throw new Error(result?.error || 'Could not create the account. Please try again.');
  storeSession(result.token, 'seller');
  return result.seller;
}

export async function adminLogin(email: string, password: string) {
  const { data, error } = await supabase.rpc('wearza_admin_login', { _email: email, _password: password });
  if (error) throw new Error('Could not sign in. Please try again.');
  const result = data as { token?: string; error?: string } | null;
  if (!result?.token) throw new Error(result?.error || 'Invalid admin credentials');
  storeSession(result.token, 'admin');
}

export async function logoutSession() {
  try { await supabase.rpc('wearza_logout'); } finally { clearSession(); }
}
