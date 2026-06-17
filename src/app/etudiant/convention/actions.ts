'use server';
import { revalidatePath } from 'next/cache';
import { prisma } from '@/lib/db';

export async function signerEtudiant(formData: FormData) {
  const id = String(formData.get('conventionId'));
  await prisma.convention.update({
    where: { id },
    data: { statut: 'SIGNEE_ETUDIANT', signeeEtudiantLe: new Date() },
  });
  revalidatePath('/etudiant/convention');
  revalidatePath('/etudiant');
  revalidatePath('/admin/conventions');
  revalidatePath('/admin');
}

export async function simulerSignatureEntreprise(formData: FormData) {
  const id = String(formData.get('conventionId'));
  await prisma.convention.update({
    where: { id },
    data: { statut: 'SIGNEE_ENTREPRISE', signeeEntrepriseLe: new Date() },
  });
  revalidatePath('/etudiant/convention');
  revalidatePath('/admin/conventions');
  revalidatePath('/admin');
}

export async function simulerSignatureAdmin(formData: FormData) {
  const id = String(formData.get('conventionId'));
  await prisma.convention.update({
    where: { id },
    data: {
      statut: 'VALIDEE',
      signeeAdminLe: new Date(),
      valideeLe: new Date(),
    },
  });
  revalidatePath('/etudiant/convention');
  revalidatePath('/admin/conventions');
  revalidatePath('/admin');
}
