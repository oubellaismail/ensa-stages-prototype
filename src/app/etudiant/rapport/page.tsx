import { getCurrentUser } from '@/lib/role';
import { prisma } from '@/lib/db';
import { STATUTS_RAPPORT, fmtDate, fmtDateTime } from '@/lib/format';
import { deposerRapport, choisirSlot } from './actions';

export default async function RapportPage() {
  const user = await getCurrentUser();
  if (!user || user.role !== 'ETUDIANT') {
    return <div className="card">Profil étudiant requis.</div>;
  }

  let rapport = await prisma.rapport.findFirst({
    where: { etudiantId: user.id },
    include: { encadrant: true, slot: true },
  });

  // Auto-create draft if missing
  if (!rapport) {
    rapport = await prisma.rapport.create({
      data: {
        titre: `Rapport de stage ${new Date().getFullYear()} — ${user.nom}`,
        statut: 'BROUILLON',
        etudiantId: user.id,
      },
      include: { encadrant: true, slot: true },
    });
  }

  const slotsLibres = await prisma.soutenanceSlot.findMany({
    where: { rapportId: null },
    orderBy: { date: 'asc' },
  });

  const s = STATUTS_RAPPORT[rapport.statut];

  return (
    <div className="space-y-6">
      <div>
        <div className="text-xs text-slate-500">Module M3 — Dépôt &amp; Soutenance</div>
        <h1 className="text-2xl font-bold text-ensa">Mon rapport de stage</h1>
      </div>

      <div className="card space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">{rapport.titre}</h2>
          <span className={`badge ${s.color}`}>{s.label}</span>
        </div>

        {rapport.statut === 'BROUILLON' && (
          <form action={deposerRapport} className="space-y-3">
            <p className="text-sm text-slate-600">
              Téléversez le PDF de votre rapport. Une fois déposé, votre encadrant pédagogique
              ({rapport.encadrant?.prenom ?? 'à assigner'} {rapport.encadrant?.nom ?? ''}) recevra
              une notification de validation.
            </p>
            <input type="hidden" name="rapportId" value={rapport.id} />
            <div>
              <label className="text-sm font-medium block mb-1">Fichier PDF (max 10 Mo)</label>
              <input
                type="file"
                name="fichier"
                accept="application/pdf"
                required
                className="block w-full text-sm border border-slate-300 rounded px-3 py-2 bg-white"
              />
            </div>
            <button type="submit" className="btn-primary">
              Déposer le rapport
            </button>
          </form>
        )}

        {rapport.statut !== 'BROUILLON' && (
          <div className="bg-slate-50 rounded p-4 text-sm space-y-1">
            <div>
              <b>Fichier :</b> {rapport.fichierNom ?? '—'}
            </div>
            <div>
              <b>Déposé le :</b> {fmtDateTime(rapport.deposeLe)}
            </div>
            {rapport.valideLe && (
              <div>
                <b>Validé le :</b> {fmtDateTime(rapport.valideLe)}
              </div>
            )}
            {rapport.noteEncadrant != null && (
              <div className="text-emerald-700 font-semibold">
                Note encadrant : {rapport.noteEncadrant}/20
              </div>
            )}
            {rapport.commentaire && (
              <div className="text-slate-600 italic">« {rapport.commentaire} »</div>
            )}
          </div>
        )}
      </div>

      <div className="card space-y-3">
        <h2 className="text-lg font-semibold">Créneau de soutenance</h2>

        {rapport.slot ? (
          <div className="bg-emerald-50 border border-emerald-200 rounded p-4 text-sm">
            <div className="font-semibold text-emerald-800 mb-1">
              Créneau réservé : {fmtDateTime(rapport.slot.date)}
            </div>
            <div className="text-slate-700">
              {rapport.slot.salle} — Jury : {rapport.slot.jury}
            </div>
          </div>
        ) : rapport.statut === 'BROUILLON' ? (
          <p className="text-sm text-slate-500">
            Déposez votre rapport pour pouvoir réserver un créneau de soutenance.
          </p>
        ) : slotsLibres.length === 0 ? (
          <p className="text-sm text-slate-500">Aucun créneau libre actuellement.</p>
        ) : (
          <div className="space-y-2">
            <p className="text-sm text-slate-600">
              Choisissez votre créneau de soutenance :
            </p>
            {slotsLibres.map((slot) => (
              <form key={slot.id} action={choisirSlot}>
                <input type="hidden" name="rapportId" value={rapport!.id} />
                <input type="hidden" name="slotId" value={slot.id} />
                <button
                  type="submit"
                  className="w-full text-left flex justify-between items-center p-3 bg-white border border-slate-200 rounded hover:border-ensa hover:bg-blue-50 transition"
                >
                  <div>
                    <div className="font-medium text-slate-800">{fmtDateTime(slot.date)}</div>
                    <div className="text-xs text-slate-500">
                      {slot.salle} — Jury : {slot.jury}
                    </div>
                  </div>
                  <span className="text-ensa text-sm">Réserver →</span>
                </button>
              </form>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
