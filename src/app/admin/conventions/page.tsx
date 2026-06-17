import { getCurrentUser } from '@/lib/role';
import { prisma } from '@/lib/db';
import { STATUTS_CONVENTION, fmtDate, joursOuvres } from '@/lib/format';
import { signerAdmin } from './actions';

export default async function AdminConventionsPage() {
  const user = await getCurrentUser();
  if (!user || user.role !== 'ADMIN') {
    return <div className="card">Profil administration requis.</div>;
  }

  const conventions = await prisma.convention.findMany({
    include: { etudiant: true, entreprise: true },
    orderBy: { creeLe: 'desc' },
  });

  const aSigner = conventions.filter((c) => c.statut === 'SIGNEE_ENTREPRISE');
  const enCours = conventions.filter(
    (c) =>
      c.statut !== 'VALIDEE' && c.statut !== 'REJETEE' && c.statut !== 'SIGNEE_ENTREPRISE'
  );
  const terminees = conventions.filter((c) => c.statut === 'VALIDEE');

  const Row = ({ c }: { c: (typeof conventions)[number] }) => {
    const s = STATUTS_CONVENTION[c.statut];
    const delai = c.valideeLe ? joursOuvres(c.creeLe, c.valideeLe) : null;
    return (
      <tr className="border-b border-slate-100">
        <td className="py-3 pr-4">
          <div className="font-medium">{c.reference}</div>
          <div className="text-xs text-slate-500">{c.titreStage}</div>
        </td>
        <td className="py-3 pr-4">
          <div>
            {c.etudiant.prenom} {c.etudiant.nom}
          </div>
          <div className="text-xs text-slate-500">{c.etudiant.filiere}</div>
        </td>
        <td className="py-3 pr-4">
          <div>{c.entreprise.nom}</div>
          <div className="text-xs text-slate-500">{c.entreprise.ville}</div>
        </td>
        <td className="py-3 pr-4">
          <span className={`badge ${s.color}`}>{s.label}</span>
        </td>
        <td className="py-3 pr-4 text-slate-600">{fmtDate(c.creeLe)}</td>
        <td className="py-3 pr-4">
          {delai !== null ? (
            <span className={delai <= 5 ? 'text-emerald-700' : 'text-amber-700'}>
              {delai} j
            </span>
          ) : (
            <span className="text-slate-400">en cours</span>
          )}
        </td>
        <td className="py-3 pr-4 text-right">
          {c.statut === 'SIGNEE_ENTREPRISE' && (
            <form action={signerAdmin}>
              <input type="hidden" name="conventionId" value={c.id} />
              <button type="submit" className="btn-success text-xs">
                Signer
              </button>
            </form>
          )}
        </td>
      </tr>
    );
  };

  const Table = ({ items, title }: { items: typeof conventions; title: string }) => (
    <div className="card">
      <h2 className="text-lg font-semibold mb-4">
        {title} <span className="text-slate-400 text-sm">({items.length})</span>
      </h2>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="border-b border-slate-200 text-left text-xs text-slate-500 uppercase">
            <tr>
              <th className="py-2 pr-4">Convention</th>
              <th className="py-2 pr-4">Étudiant</th>
              <th className="py-2 pr-4">Entreprise</th>
              <th className="py-2 pr-4">Statut</th>
              <th className="py-2 pr-4">Créée le</th>
              <th className="py-2 pr-4">Délai</th>
              <th className="py-2 pr-4 text-right">Action</th>
            </tr>
          </thead>
          <tbody>
            {items.map((c) => (
              <Row key={c.id} c={c} />
            ))}
            {items.length === 0 && (
              <tr>
                <td colSpan={7} className="py-6 text-center text-slate-400">
                  Aucune convention.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      <div>
        <div className="text-xs text-slate-500">Administration · Module M2</div>
        <h1 className="text-2xl font-bold text-ensa">Conventions de stage</h1>
        <div className="text-sm text-slate-600">
          Suivi du circuit signature électronique.
        </div>
      </div>

      {aSigner.length > 0 && (
        <div className="card border-amber-300 bg-amber-50">
          <div className="text-sm">
            <b>{aSigner.length} convention(s)</b> attendent votre signature pour finaliser
            le stage.
          </div>
        </div>
      )}

      <Table items={aSigner} title="À signer par l'administration" />
      <Table items={enCours} title="En cours de circuit" />
      <Table items={terminees} title="Validées" />
    </div>
  );
}
