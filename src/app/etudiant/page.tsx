import Link from 'next/link';
import { getCurrentUser } from '@/lib/role';
import { prisma } from '@/lib/db';
import { STATUTS_CONVENTION, STATUTS_RAPPORT, fmtDate } from '@/lib/format';

export default async function EtudiantHome() {
  const user = await getCurrentUser();
  if (!user || user.role !== 'ETUDIANT') {
    return <div className="card">Veuillez sélectionner un profil étudiant en haut à droite.</div>;
  }

  const [convention, rapport] = await Promise.all([
    prisma.convention.findFirst({
      where: { etudiantId: user.id },
      include: { entreprise: true, maitreStage: true },
      orderBy: { creeLe: 'desc' },
    }),
    prisma.rapport.findFirst({
      where: { etudiantId: user.id },
      include: { encadrant: true, slot: true },
    }),
  ]);

  const sConv = convention ? STATUTS_CONVENTION[convention.statut] : null;
  const sRap = rapport ? STATUTS_RAPPORT[rapport.statut] : null;

  return (
    <div className="space-y-6">
      <div>
        <div className="text-xs text-slate-500">Espace Étudiant</div>
        <h1 className="text-2xl font-bold text-ensa">
          Bonjour {user.prenom} {user.nom}
        </h1>
        <div className="text-sm text-slate-600">
          {user.filiere} — Cycle {user.cycle}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="card">
          <div className="flex items-start justify-between mb-3">
            <div>
              <div className="text-xs text-slate-500 uppercase tracking-wide">Ma convention</div>
              <h2 className="text-lg font-semibold">
                {convention?.titreStage ?? 'Pas encore de convention'}
              </h2>
            </div>
            {sConv && <span className={`badge ${sConv.color}`}>{sConv.label}</span>}
          </div>

          {convention && (
            <div className="text-sm text-slate-700 space-y-1 mb-4">
              <div>
                <b>Entreprise :</b> {convention.entreprise.nom} ({convention.entreprise.ville})
              </div>
              <div>
                <b>Période :</b> {fmtDate(convention.dateDebut)} → {fmtDate(convention.dateFin)}
              </div>
              <div>
                <b>Maître de stage :</b> {convention.maitreStage.prenom}{' '}
                {convention.maitreStage.nom}
              </div>
            </div>
          )}
          <Link href="/etudiant/convention" className="btn-primary text-sm">
            Voir / signer la convention
          </Link>
        </div>

        <div className="card">
          <div className="flex items-start justify-between mb-3">
            <div>
              <div className="text-xs text-slate-500 uppercase tracking-wide">Mon rapport</div>
              <h2 className="text-lg font-semibold">
                {rapport?.titre ?? 'À créer'}
              </h2>
            </div>
            {sRap && <span className={`badge ${sRap.color}`}>{sRap.label}</span>}
          </div>

          {rapport && (
            <div className="text-sm text-slate-700 space-y-1 mb-4">
              {rapport.encadrant && (
                <div>
                  <b>Encadrant :</b> {rapport.encadrant.prenom} {rapport.encadrant.nom}
                </div>
              )}
              {rapport.deposeLe && (
                <div>
                  <b>Déposé le :</b> {fmtDate(rapport.deposeLe)}
                </div>
              )}
              {rapport.slot && (
                <div>
                  <b>Soutenance :</b> {fmtDate(rapport.slot.date)} — {rapport.slot.salle}
                </div>
              )}
              {rapport.noteEncadrant != null && (
                <div className="text-emerald-700 font-semibold">
                  Note : {rapport.noteEncadrant}/20
                </div>
              )}
            </div>
          )}
          <Link href="/etudiant/rapport" className="btn-primary text-sm">
            Gérer mon rapport
          </Link>
        </div>
      </div>
    </div>
  );
}
