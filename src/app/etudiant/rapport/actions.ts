'use server';
import { revalidatePath } from 'next/cache';
import { writeFile, mkdir } from 'fs/promises';
import path from 'path';
import { prisma } from '@/lib/db';
import { getCurrentUserId } from '@/lib/role';

export async function deposerRapport(formData: FormData) {
  const uid = await getCurrentUserId();
  if (!uid) throw new Error('Non authentifié');

  const rapportId = String(formData.get('rapportId'));
  const file = formData.get('fichier') as File;
  if (!file || file.size === 0) throw new Error('Fichier manquant');

  const uploadsDir = path.join(process.cwd(), 'uploads');
  await mkdir(uploadsDir, { recursive: true });
  const safeName = `${Date.now()}_${file.name.replace(/[^a-zA-Z0-9._-]/g, '_')}`;
  const buf = Buffer.from(await file.arrayBuffer());
  await writeFile(path.join(uploadsDir, safeName), buf);

  // Auto-assign encadrant matching filière if none
  const rapport = await prisma.rapport.findUnique({ where: { id: rapportId } });
  if (!rapport) throw new Error('Rapport introuvable');

  let encadrantId = rapport.encadrantId;
  if (!encadrantId) {
    const etu = await prisma.user.findUnique({ where: { id: uid } });
    const enc = await prisma.user.findFirst({
      where: { role: 'ENCADRANT', filiere: etu?.filiere ?? undefined },
    });
    encadrantId = enc?.id ?? null;
  }

  await prisma.rapport.update({
    where: { id: rapportId },
    data: {
      statut: 'DEPOSE',
      fichierNom: file.name,
      fichierPath: `/uploads/${safeName}`,
      deposeLe: new Date(),
      encadrantId,
    },
  });

  revalidatePath('/etudiant/rapport');
  revalidatePath('/etudiant');
  revalidatePath('/encadrant');
  revalidatePath('/admin');
}

export async function choisirSlot(formData: FormData) {
  const rapportId = String(formData.get('rapportId'));
  const slotId = String(formData.get('slotId'));

  // Free any old slot
  await prisma.soutenanceSlot.updateMany({
    where: { rapportId },
    data: { rapportId: null },
  });
  await prisma.soutenanceSlot.update({
    where: { id: slotId },
    data: { rapportId },
  });

  revalidatePath('/etudiant/rapport');
  revalidatePath('/etudiant');
  revalidatePath('/admin');
}
