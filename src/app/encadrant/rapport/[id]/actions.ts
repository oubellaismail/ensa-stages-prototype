'use server';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { prisma } from '@/lib/db';

export async function validerRapport(formData: FormData) {
  const id = String(formData.get('rapportId'));
  const note = Number(formData.get('note'));
  const commentaire = String(formData.get('commentaire') ?? '');
  await prisma.rapport.update({
    where: { id },
    data: {
      statut: 'VALIDE',
      noteEncadrant: Number.isFinite(note) ? Math.round(note) : null,
      commentaire,
      valideLe: new Date(),
    },
  });
  revalidatePath('/encadrant');
  revalidatePath('/etudiant/rapport');
  revalidatePath('/admin');
  redirect('/encadrant');
}

export async function rejeterRapport(formData: FormData) {
  const id = String(formData.get('rapportId'));
  const commentaire = String(formData.get('commentaire') ?? '');
  await prisma.rapport.update({
    where: { id },
    data: {
      statut: 'REJETE',
      commentaire,
    },
  });
  revalidatePath('/encadrant');
  revalidatePath('/etudiant/rapport');
  redirect('/encadrant');
}
