'use server';
import { revalidatePath } from 'next/cache';
import { prisma } from '@/lib/db';

export async function signerAdmin(formData: FormData) {
  const id = String(formData.get('conventionId'));
  await prisma.convention.update({
    where: { id },
    data: {
      statut: 'VALIDEE',
      signeeAdminLe: new Date(),
      valideeLe: new Date(),
    },
  });
  revalidatePath('/admin/conventions');
  revalidatePath('/admin');
  revalidatePath('/etudiant/convention');
  revalidatePath('/etudiant');
}

export async function renvoyerConvention(formData: FormData) {
  const id = String(formData.get('conventionId'));
  await prisma.convention.update({
    where: { id },
    data: { statut: 'ENVOYEE', envoyeeLe: new Date() },
  });
  revalidatePath('/admin/conventions');
  revalidatePath('/etudiant/convention');
}
