import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  // Wipe
  await prisma.soutenanceSlot.deleteMany();
  await prisma.rapport.deleteMany();
  await prisma.convention.deleteMany();
  await prisma.entreprise.deleteMany();
  await prisma.user.deleteMany();

  // ─── Users ─────────────────────────────────────────────────────────────
  const admin = await prisma.user.create({
    data: {
      email: 'scolarite@ensa-agadir.ma',
      nom: 'BENALI',
      prenom: 'Karim',
      role: 'ADMIN',
    },
  });

  const enc1 = await prisma.user.create({
    data: {
      email: 'h.amrani@ensa-agadir.ma',
      nom: 'AMRANI',
      prenom: 'Hassan',
      role: 'ENCADRANT',
      filiere: 'SITCN',
    },
  });
  const enc2 = await prisma.user.create({
    data: {
      email: 'f.zaidi@ensa-agadir.ma',
      nom: 'ZAIDI',
      prenom: 'Fatima',
      role: 'ENCADRANT',
      filiere: 'SDBDIA',
    },
  });

  const etudiants = await Promise.all([
    prisma.user.create({
      data: {
        email: 'k.benjelloun@etu.ensa-agadir.ma',
        nom: 'BENJELLOUN',
        prenom: 'Khalid',
        role: 'ETUDIANT',
        filiere: 'SITCN',
        cycle: 'CI2',
      },
    }),
    prisma.user.create({
      data: {
        email: 's.elmansouri@etu.ensa-agadir.ma',
        nom: 'EL MANSOURI',
        prenom: 'Salma',
        role: 'ETUDIANT',
        filiere: 'SITCN',
        cycle: 'CI2',
      },
    }),
    prisma.user.create({
      data: {
        email: 'y.bouhaddou@etu.ensa-agadir.ma',
        nom: 'BOUHADDOU',
        prenom: 'Youssef',
        role: 'ETUDIANT',
        filiere: 'SDBDIA',
        cycle: 'CI2',
      },
    }),
    prisma.user.create({
      data: {
        email: 'a.hamdaoui@etu.ensa-agadir.ma',
        nom: 'HAMDAOUI',
        prenom: 'Amine',
        role: 'ETUDIANT',
        filiere: 'SDBDIA',
        cycle: 'CI2',
      },
    }),
    prisma.user.create({
      data: {
        email: 'n.kabbaj@etu.ensa-agadir.ma',
        nom: 'KABBAJ',
        prenom: 'Nora',
        role: 'ETUDIANT',
        filiere: 'SITCN',
        cycle: 'CI1',
      },
    }),
  ]);

  // Maîtres de stage (entreprise side)
  const m1 = await prisma.user.create({
    data: {
      email: 'r.tazi@inwi.ma',
      nom: 'TAZI',
      prenom: 'Rachid',
      role: 'ENTREPRISE',
    },
  });
  const m2 = await prisma.user.create({
    data: {
      email: 's.bouzidi@dxc.com',
      nom: 'BOUZIDI',
      prenom: 'Soufiane',
      role: 'ENTREPRISE',
    },
  });
  const m3 = await prisma.user.create({
    data: {
      email: 'm.chakir@ocp.ma',
      nom: 'CHAKIR',
      prenom: 'Mounia',
      role: 'ENTREPRISE',
    },
  });

  // ─── Entreprises ──────────────────────────────────────────────────────
  const e1 = await prisma.entreprise.create({
    data: { nom: 'Inwi', ville: 'Casablanca', secteur: 'Télécom' },
  });
  const e2 = await prisma.entreprise.create({
    data: { nom: 'DXC Technology', ville: 'Rabat', secteur: 'IT Services' },
  });
  const e3 = await prisma.entreprise.create({
    data: { nom: 'OCP Group', ville: 'Khouribga', secteur: 'Industrie' },
  });

  // ─── Conventions with varied statuses (so KPIs are meaningful) ────────
  const now = Date.now();
  const days = (n: number) => new Date(now - n * 86400000);

  await prisma.convention.create({
    data: {
      reference: 'CONV-2026-001',
      titreStage: 'Audit sécurité IAM — Inwi',
      dateDebut: new Date('2026-07-01'),
      dateFin: new Date('2026-09-30'),
      statut: 'VALIDEE',
      creeLe: days(28),
      envoyeeLe: days(27),
      signeeEtudiantLe: days(26),
      signeeEntrepriseLe: days(24),
      signeeAdminLe: days(23),
      valideeLe: days(23),
      etudiantId: etudiants[0].id,
      maitreStageId: m1.id,
      entrepriseId: e1.id,
    },
  });
  await prisma.convention.create({
    data: {
      reference: 'CONV-2026-002',
      titreStage: 'Plateforme data pipeline — DXC',
      dateDebut: new Date('2026-07-15'),
      dateFin: new Date('2026-10-15'),
      statut: 'SIGNEE_ADMIN',
      creeLe: days(21),
      envoyeeLe: days(20),
      signeeEtudiantLe: days(19),
      signeeEntrepriseLe: days(15),
      signeeAdminLe: days(13),
      etudiantId: etudiants[1].id,
      maitreStageId: m2.id,
      entrepriseId: e2.id,
    },
  });
  await prisma.convention.create({
    data: {
      reference: 'CONV-2026-003',
      titreStage: 'MLOps prévisions production — OCP',
      dateDebut: new Date('2026-08-01'),
      dateFin: new Date('2026-10-31'),
      statut: 'SIGNEE_ENTREPRISE',
      creeLe: days(14),
      envoyeeLe: days(13),
      signeeEtudiantLe: days(12),
      signeeEntrepriseLe: days(2),
      etudiantId: etudiants[2].id,
      maitreStageId: m3.id,
      entrepriseId: e3.id,
    },
  });
  await prisma.convention.create({
    data: {
      reference: 'CONV-2026-004',
      titreStage: 'Recommandation produits — OCP',
      dateDebut: new Date('2026-07-10'),
      dateFin: new Date('2026-10-10'),
      statut: 'SIGNEE_ETUDIANT',
      creeLe: days(5),
      envoyeeLe: days(4),
      signeeEtudiantLe: days(3),
      etudiantId: etudiants[3].id,
      maitreStageId: m3.id,
      entrepriseId: e3.id,
    },
  });
  await prisma.convention.create({
    data: {
      reference: 'CONV-2026-005',
      titreStage: 'Sécurité réseau opérateur — Inwi',
      dateDebut: new Date('2026-07-01'),
      dateFin: new Date('2026-09-30'),
      statut: 'BROUILLON',
      creeLe: days(1),
      etudiantId: etudiants[4].id,
      maitreStageId: m1.id,
      entrepriseId: e1.id,
    },
  });

  // ─── Rapports + Soutenance slots ──────────────────────────────────────
  await prisma.rapport.create({
    data: {
      titre: 'Audit IAM Zero Trust — Inwi',
      statut: 'VALIDE',
      fichierNom: 'rapport_BENJELLOUN_Inwi.pdf',
      fichierPath: '/uploads/demo_rapport.pdf',
      noteEncadrant: 17,
      commentaire: 'Travail rigoureux, méthodologie solide.',
      deposeLe: days(7),
      valideLe: days(2),
      etudiantId: etudiants[0].id,
      encadrantId: enc1.id,
    },
  });
  await prisma.rapport.create({
    data: {
      titre: 'Pipeline data DXC',
      statut: 'DEPOSE',
      fichierNom: 'rapport_ELMANSOURI_DXC.pdf',
      fichierPath: '/uploads/demo_rapport.pdf',
      deposeLe: days(3),
      etudiantId: etudiants[1].id,
      encadrantId: enc1.id,
    },
  });
  await prisma.rapport.create({
    data: {
      titre: 'MLOps prévisions OCP',
      statut: 'BROUILLON',
      etudiantId: etudiants[2].id,
      encadrantId: enc2.id,
    },
  });

  // Soutenance slots (some assigned, some free)
  const slot1 = await prisma.soutenanceSlot.create({
    data: {
      date: new Date('2026-10-12T09:00:00'),
      salle: 'Amphi A — Bloc 3',
      jury: 'Pr. AMRANI, Pr. ZAIDI, Pr. EL HASSANI',
    },
  });
  const validRapport = await prisma.rapport.findFirst({ where: { statut: 'VALIDE' } });
  if (validRapport) {
    await prisma.soutenanceSlot.update({
      where: { id: slot1.id },
      data: { rapportId: validRapport.id },
    });
  }

  await prisma.soutenanceSlot.create({
    data: {
      date: new Date('2026-10-12T10:30:00'),
      salle: 'Salle B12',
      jury: 'Pr. AMRANI, Pr. EL HASSANI',
    },
  });
  await prisma.soutenanceSlot.create({
    data: {
      date: new Date('2026-10-12T14:00:00'),
      salle: 'Salle B12',
      jury: 'Pr. ZAIDI, Pr. EL HASSANI',
    },
  });
  await prisma.soutenanceSlot.create({
    data: {
      date: new Date('2026-10-13T09:00:00'),
      salle: 'Amphi A — Bloc 3',
      jury: 'Pr. AMRANI, Pr. ZAIDI',
    },
  });
  await prisma.soutenanceSlot.create({
    data: {
      date: new Date('2026-10-13T11:00:00'),
      salle: 'Amphi A — Bloc 3',
      jury: 'Pr. AMRANI, Pr. ZAIDI',
    },
  });

  console.log('Seed terminé.');
  console.log(`  Étudiants : ${etudiants.length}`);
  console.log(`  Encadrants : 2 | Admin : 1 | Maîtres de stage : 3`);
  console.log(`  Conventions : 5 (statuts variés) | Rapports : 3 | Slots : 5`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
