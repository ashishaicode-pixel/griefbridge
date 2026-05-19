// Auth API — wraps the api-auth Edge Function (JWT-based, no Supabase SDK)

import { callFn } from './client';
import type { AuthUser } from '@/types/types';

export type { AuthUser };

interface AuthResult {
  token: string;
  user: AuthUser;
}

interface ValidateResult {
  valid: boolean;
  user: AuthUser;
}

const TOKEN_KEY = 'gb_token';
const USER_KEY = 'gb_user';

export function saveSession(token: string, user: AuthUser) {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

export function loadSession(): { token: string; user: AuthUser } | null {
  const token = localStorage.getItem(TOKEN_KEY);
  const userRaw = localStorage.getItem(USER_KEY);
  if (!token || !userRaw) return null;
  try {
    return { token, user: JSON.parse(userRaw) as AuthUser };
  } catch {
    return null;
  }
}

export function clearSession() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
  localStorage.removeItem('anon_credential_id');
}

export async function apiRegister(username: string, password: string): Promise<AuthResult> {
  return callFn<AuthResult>('api-auth', { action: 'register', username, password });
}

export async function apiLogin(username: string, password: string): Promise<AuthResult> {
  return callFn<AuthResult>('api-auth', { action: 'login', username, password });
}

export async function apiAnonSession(credentialId: string): Promise<AuthResult> {
  return callFn<AuthResult>('api-auth', { action: 'anon', credentialId });
}

export async function apiValidateToken(token: string): Promise<ValidateResult> {
  return callFn<ValidateResult>('api-auth', { action: 'validate', token });
}
