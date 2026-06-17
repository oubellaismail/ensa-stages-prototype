import { getCurrentUser } from '@/lib/role';
import { prisma } from '@/lib/db';
import { STATUTS_CONVENTION, fmtDate, fmtDateTime, joursOuvres } from '@/lib/format';
import { signerEtudiant, simulerSignatureEntreprise, simulerSignatureAdmin } from './actions';

export default async function ConventionEtudiantPage() {
  const user = await getCurrentUser();
  if (!user || user.role !== 'ETUDIANT') {
    return <div className="card">Profil étudiant requis.</div>;
  }

  const convention = await prisma.convention.findFirst({
    where: { etudiantId: user.id },
    include: { entreprise: true, maitreStage: true },
    orderBy: { creeLe: 'desc' },
  });

  if (!convention) {
    return (
      <div className="card">
        <h1 className="text-xl font-bold mb-2">Aucune convention en cours</h1>
        <p className="text-sm text-slate-600">
          Vous n'avez pas encore de convention. Démarrez une candidature dans le module M1
          (recherche de stage) pour qu'une convention soit générée.
        </p>
      </div>
    );
  }

  const s = STATUTS_CONVENTION[convention.statut];
  const delaiTotal =
    convention.valideeLe || convention.signeeAdminLe
      ? joursOuvres(
          convention.creeLe,
          convention.valideeLe ?? convention.signeeAdminLe!
        )
      : null;

  const Step = ({ n, label, done, when }: { n: number; label: string; done: boolean; when?: Date | null }) => (
    <li className="flex items-start gap-3">
      <div
        className={`flex items-center justify-center w-7 h-7 rounded-full text-xs font-bold ${
          done ? 'bg-emerald-500 text-white' : 'bg-slate-200 text-slate-500'
        }`}
      >
        {done ? 'OK' : n}
      </div>
      <div className="flex-1">
        <div className={`text-sm ${done ? 'text-slate-800 font-medium' : 'text-slate-500'}`}>
          {label}
        </div>
        {when && <div className="text-xs text-slate-400">{fmtDateTime(when)}</div>}
      </div>
    </li>
  );

  const canSignEtudiant = convention.statut === 'ENVOYEE';
  const canSimulateEntreprise = convention.statut === 'SIGNEE_ETUDIANT';
  const canSimulateAdmin = convention.statut === 'SIGNEE_ENTREPRISE';

  return (
    <div className="space-y-6">
      <div>
        <div className="text-xs text-slate-500">Module M2 — Convention électronique</div>
        <h1 className="text-2xl font-bold text-ensa">Convention {convention.reference}</h1>
      </div>

      <div className="card space-y-4">
        <div className="flex items-start justify-between">
          <div>
            <div className="text-lg font-semibold">{convention.titreStage}</div>
            <div className="text-sm text-slate-600">
              {convention.entreprise.nom} — {convention.entreprise.ville} ·{' '}
              {convention.entreprise.secteur}
            </div>
            <div className="text-sm text-slate-600 mt-1">
              {fmtDate(convention.dateDebut)} → {fmtDate(convention.dateFin)}
            </div>
          </div>
          <span className={`badge ${s.color} text-sm`}>{s.label}</span>
        </div>

        <ol className="space-y-3 pt-3 border-t border-slate-100">
          <Step n={1} label="Convention envoyée" done={!!convention.envoyeeLe} when={convention.envoyeeLe} />
          <Step n={2} label="Signée par l'étudiant" done={!!convention.signeeEtudiantLe} when={convention.signeeEtudiantLe} />
          <Step n={3} label="Signée par l'entreprise" done={!!convention.signeeEntrepriseLe} when={convention.signeeEntrepriseLe} />
          <Step n={4} label="Signée par l'administration ENSA" done={!!convention.signeeAdminLe} when={convention.signeeAdminLe} />
          <Step n={5} label="Validée — stage officiel" done={!!convention.valideeLe} when={convention.valideeLe} />
        </ol>

        {delaiTotal !== null && (
          <div className="bg-emerald-50 border border-emerald-200 rounded p-3 text-sm">
            <b>Délai total :</b> {delaiTotal} jours
            {delaiTotal <= 5 ? (
              <span className="text-emerald-700 ml-2">Sous la cible SMART (&lt; 5 j)</span>
            ) : (
              <span className="text-amber-700 ml-2">Cible SMART : &lt; 5 j</span>
            )}
          </div>
        )}

        <div className="pt-3 border-t border-slate-100 space-y-2">
          {canSignEtudiant && (
            <form action={signerEtudiant}>
              <input type="hidden" name="conventionId" value={convention.id} />
              <button type="submit" className="btn-success">
                Signer électroniquement
              </button>
            </form>
          )}
          {canSimulateEntreprise && (
            <form action={simulerSignatureEntreprise}>
              <input type="hidden" name="conventionId" value={convention.id} />
              <p className="text-xs text-slate-500 mb-1">
                Démo : simuler la signature côté maître de stage.
              </p>
              <button type="submit" className="btn-secondary">
                Simuler signature entreprise
              </button>
            </form>
          )}
          {canSimulateAdmin && (
            <form action={simulerSignatureAdmin}>
              <input type="hidden" name="conventionId" value={convention.id} />
              <p className="text-xs text-slate-500 mb-1">
                Démo : simuler la signature côté administration ENSA.
              </p>
              <button type="submit" className="btn-secondary">
                Simuler signature administration
              </button>
            </form>
          )}
          {convention.statut === 'VALIDEE' && (
            <div className="text-emerald-700 text-sm font-medium">
              Convention complète. Stage officiellement validé.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
