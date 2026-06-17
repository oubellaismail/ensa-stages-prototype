'use server';
import { redirect } from 'next/navigation';
import { authenticate, setCurrentUser, clearCurrentUser } from '@/lib/role';

export async function loginAction(formData: FormData) {
  const email = String(formData.get('email') ?? '');
  const password = String(formData.get('password') ?? '');
  const result = await authenticate(email, password);
  if (!result.ok) {
    const url = new URL('http://x/login');
    url.searchParams.set('err', result.error);
    url.searchParams.set('email', email);
    redirect(`/login?${url.searchParams.toString()}`);
  }
  await setCurrentUser(result.uid);
  if (result.role === 'ETUDIANT') redirect('/etudiant');
  if (result.role === 'ENCADRANT') redirect('/encadrant');
  redirect('/admin');
}

export async function logoutAction() {
  await clearCurrentUser();
  redirect('/login');
}
