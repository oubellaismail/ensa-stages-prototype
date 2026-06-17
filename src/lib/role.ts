import { cookies } from 'next/headers';
import { prisma } from './db';

export type Role = 'ETUDIANT' | 'ENCADRANT' | 'ADMIN';

export const DEMO_PASSWORD = 'ensa2026';

export async function getCurrentUserId(): Promise<string | null> {
  const c = await cookies();
  return c.get('uid')?.value ?? null;
}

export async function getCurrentUser() {
  const uid = await getCurrentUserId();
  if (!uid) return null;
  return prisma.user.findUnique({ where: { id: uid } });
}

export async function setCurrentUser(uid: string) {
  const c = await cookies();
  c.set('uid', uid, { httpOnly: false, path: '/' });
}

export async function clearCurrentUser() {
  const c = await cookies();
  c.delete('uid');
}

export async function authenticate(
  email: string,
  password: string
): Promise<{ ok: true; uid: string; role: string } | { ok: false; error: string }> {
  if (!email || !password) return { ok: false, error: 'Identifiants requis.' };
  if (password !== DEMO_PASSWORD) {
    return { ok: false, error: 'Mot de passe incorrect.' };
  }
  const user = await prisma.user.findUnique({ where: { email: email.toLowerCase().trim() } });
  if (!user) return { ok: false, error: 'Aucun compte avec cet email.' };
  if (user.role === 'ENTREPRISE') {
    return { ok: false, error: "L'espace entreprise n'est pas inclus dans cette démo." };
  }
  return { ok: true, uid: user.id, role: user.role };
}
