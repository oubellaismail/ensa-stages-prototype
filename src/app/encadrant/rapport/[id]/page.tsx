import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getCurrentUser } from '@/lib/role';
import { prisma } from '@/lib/db';
import { STATUTS_RAPPORT, fmtDateTime, fmtDate } from '@/lib/format';
import { validerRapport, rejeterRapport } from './actions';

export default async function RapportDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const user = await getCurrentUser();
  if (!user || user.role !== 'ENCADRANT') {
    return <div className="card">Profil encadrant requis.</div>;
  }

  const rapport = await prisma.rapport.findUnique({
    where: { id },
    include: { etudiant: true, slot: true, encadrant: true },
  });
  if (!rapport) notFound();

  const s = STATUTS_RAPPORT[rapport.statut];
  const decisionPossible = rapport.statut === 'DEPOSE';

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2 text-sm">
        <Link href="/encadrant" className="text-ensa hover:underline">
          ← Mes étudiants
        </Link>
      </div>

      <div>
        <div className="text-xs text-slate-500">Module M3 — Évaluation rapport</div>
        <h1 className="text-2xl font-bold text-ensa">{rapport.titre}</h1>
        <div className="text-sm text-slate-600 mt-1">
          {rapport.etudiant.prenom} {rapport.etudiant.nom} · {rapport.etudiant.filiere} ·{' '}
          Cycle {rapport.etudiant.cycle}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="card">
          <div className="text-xs text-slate-500 mb-1">Statut</div>
          <span className={`badge ${s.color}`}>{s.label}</span>
        </div>
        <div className="card">
          <div className="text-xs text-slate-500 mb-1">Déposé le</div>
          <div className="text-sm font-medium">{fmtDateTime(rapport.deposeLe)}</div>
        </div>
        <div className="card">
          <div className="text-xs text-slate-500 mb-1">Soutenance</div>
          <div className="text-sm font-medium">
            {rapport.slot ? fmtDate(rapport.slot.date) : 'Non planifiée'}
          </div>
          {rapport.slot && (
            <div className="text-xs text-slate-500">
              Salle {rapport.slot.salle}
            </div>
          )}
        </div>
      </div>

      <div className="card">
        <h2 className="text-lg font-semibold mb-3">Document déposé</h2>
        {rapport.fichierPath ? (
          <div className="flex items-center justify-between bg-slate-50 border border-slate-200 rounded p-3">
            <div className="flex items-center gap-3">
              <div className="bg-ensa text-white text-xs font-bold rounded px-2 py-1">PDF</div>
              <div>
                <div className="font-medium text-sm">{rapport.fichierNom}</div>
                <div className="text-xs text-slate-500">{rapport.fichierPath}</div>
              </div>
            </div>
            <a
              href={rapport.fichierPath}
              target="_blank"
              className="text-ensa font-medium text-sm hover:underline"
            >
              Ouvrir →
            </a>
          </div>
        ) : (
          <div className="text-sm text-slate-500">
            Aucun fichier déposé pour le moment.
          </div>
        )}
      </div>

      {rapport.statut === 'VALIDE' && (
        <div className="card border-emerald-300 bg-emerald-50">
          <h2 className="text-lg font-semibold mb-2 text-emerald-800">
            Rapport validé
          </h2>
          {rapport.noteEncadrant != null && (
            <div className="text-sm mb-2">
              <b>Note :</b> {rapport.noteEncadrant}/20
            </div>
          )}
          {rapport.commentaire && (
            <div className="text-sm whitespace-pre-wrap">
              <b>Commentaire :</b>
              <br />
              {rapport.commentaire}
            </div>
          )}
        </div>
      )}

      {rapport.statut === 'REJETE' && (
        <div className="card border-amber-300 bg-amber-50">
          <h2 className="text-lg font-semibold mb-2 text-amber-800">
            Rapport à corriger
          </h2>
          {rapport.commentaire && (
            <div className="text-sm whitespace-pre-wrap">{rapport.commentaire}</div>
          )}
        </div>
      )}

      {decisionPossible && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <form action={validerRapport} className="card space-y-3">
            <input type="hidden" name="rapportId" value={rapport.id} />
            <h3 className="font-semibold text-emerald-700">Valider le rapport</h3>
            <div>
              <label className="block text-xs text-slate-600 mb-1">Note /20</label>
              <input
                type="number"
                name="note"
                min={0}
                max={20}
                step={0.25}
                defaultValue={14}
                required
                className="w-full border border-slate-300 rounded px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-600 mb-1">
                Commentaire (optionnel)
              </label>
              <textarea
                name="commentaire"
                rows={3}
                className="w-full border border-slate-300 rounded px-3 py-2 text-sm"
                placeholder="Points forts, axes d'amélioration..."
              />
            </div>
            <button type="submit" className="btn-success w-full">
              Valider
            </button>
          </form>

          <form action={rejeterRapport} className="card space-y-3">
            <input type="hidden" name="rapportId" value={rapport.id} />
            <h3 className="font-semibold text-amber-700">Demander corrections</h3>
            <div>
              <label className="block text-xs text-slate-600 mb-1">
                Commentaire (requis)
              </label>
              <textarea
                name="commentaire"
                rows={5}
                required
                className="w-full border border-slate-300 rounded px-3 py-2 text-sm"
                placeholder="Éléments à corriger avant nouvelle soumission..."
              />
            </div>
            <button type="submit" className="btn-secondary w-full">
              Renvoyer pour correction
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
