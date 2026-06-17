import Link from 'next/link';
import { getCurrentUser } from '@/lib/role';
import { prisma } from '@/lib/db';
import { STATUTS_RAPPORT, fmtDate } from '@/lib/format';

export default async function EncadrantHome() {
  const user = await getCurrentUser();
  if (!user || user.role !== 'ENCADRANT') {
    return <div className="card">Profil encadrant requis.</div>;
  }

  const rapports = await prisma.rapport.findMany({
    where: { encadrantId: user.id },
    include: { etudiant: true, slot: true },
    orderBy: { createdAt: 'desc' },
  });

  const aValider = rapports.filter((r) => r.statut === 'DEPOSE').length;

  return (
    <div className="space-y-6">
      <div>
        <div className="text-xs text-slate-500">Espace Encadrant</div>
        <h1 className="text-2xl font-bold text-ensa">
          {user.prenom} {user.nom}
        </h1>
        <div className="text-sm text-slate-600">Filière {user.filiere}</div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="card">
          <div className="text-3xl font-bold text-ensa">{rapports.length}</div>
          <div className="text-sm text-slate-600 mt-1">Étudiants encadrés</div>
        </div>
        <div className="card">
          <div className="text-3xl font-bold text-amber-600">{aValider}</div>
          <div className="text-sm text-slate-600 mt-1">Rapports en attente de validation</div>
        </div>
        <div className="card">
          <div className="text-3xl font-bold text-emerald-600">
            {rapports.filter((r) => r.statut === 'VALIDE').length}
          </div>
          <div className="text-sm text-slate-600 mt-1">Rapports validés</div>
        </div>
      </div>

      <div className="card">
        <h2 className="text-lg font-semibold mb-4">Mes étudiants</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b border-slate-200 text-left text-xs text-slate-500 uppercase">
              <tr>
                <th className="py-2 pr-4">Étudiant</th>
                <th className="py-2 pr-4">Rapport</th>
                <th className="py-2 pr-4">Statut</th>
                <th className="py-2 pr-4">Déposé le</th>
                <th className="py-2 pr-4">Soutenance</th>
                <th className="py-2 pr-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {rapports.map((r) => {
                const s = STATUTS_RAPPORT[r.statut];
                return (
                  <tr key={r.id} className="border-b border-slate-100">
                    <td className="py-3 pr-4 font-medium">
                      {r.etudiant.prenom} {r.etudiant.nom}
                      <div className="text-xs text-slate-500">{r.etudiant.filiere}</div>
                    </td>
                    <td className="py-3 pr-4 text-slate-600">{r.titre}</td>
                    <td className="py-3 pr-4">
                      <span className={`badge ${s.color}`}>{s.label}</span>
                    </td>
                    <td className="py-3 pr-4 text-slate-600">{fmtDate(r.deposeLe)}</td>
                    <td className="py-3 pr-4 text-slate-600">
                      {r.slot ? fmtDate(r.slot.date) : '—'}
                    </td>
                    <td className="py-3 pr-4 text-right">
                      <Link
                        href={`/encadrant/rapport/${r.id}`}
                        className="text-ensa font-medium hover:underline"
                      >
                        Examiner →
                      </Link>
                    </td>
                  </tr>
                );
              })}
              {rapports.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-400">
                    Aucun étudiant assigné.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
