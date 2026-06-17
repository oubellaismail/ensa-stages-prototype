import Link from 'next/link';
import { getCurrentUser } from '@/lib/role';
import { prisma } from '@/lib/db';
import { STATUTS_RAPPORT, fmtDate } from '@/lib/format';

export default async function AdminRapportsPage() {
  const user = await getCurrentUser();
  if (!user || user.role !== 'ADMIN') {
    return <div className="card">Profil administration requis.</div>;
  }

  const rapports = await prisma.rapport.findMany({
    include: { etudiant: true, encadrant: true, slot: true },
    orderBy: { createdAt: 'desc' },
  });

  return (
    <div className="space-y-6">
      <div>
        <div className="text-xs text-slate-500">Administration · Module M3</div>
        <h1 className="text-2xl font-bold text-ensa">Rapports déposés</h1>
        <div className="text-sm text-slate-600">
          Centralisation des rapports — fin des soumissions papier/email.
        </div>
      </div>

      <div className="card">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b border-slate-200 text-left text-xs text-slate-500 uppercase">
              <tr>
                <th className="py-2 pr-4">Étudiant</th>
                <th className="py-2 pr-4">Titre</th>
                <th className="py-2 pr-4">Encadrant</th>
                <th className="py-2 pr-4">Statut</th>
                <th className="py-2 pr-4">Déposé le</th>
                <th className="py-2 pr-4">Note</th>
                <th className="py-2 pr-4">Soutenance</th>
                <th className="py-2 pr-4">Fichier</th>
              </tr>
            </thead>
            <tbody>
              {rapports.map((r) => {
                const s = STATUTS_RAPPORT[r.statut];
                return (
                  <tr key={r.id} className="border-b border-slate-100">
                    <td className="py-3 pr-4">
                      <div className="font-medium">
                        {r.etudiant.prenom} {r.etudiant.nom}
                      </div>
                      <div className="text-xs text-slate-500">{r.etudiant.filiere}</div>
                    </td>
                    <td className="py-3 pr-4 text-slate-700">{r.titre}</td>
                    <td className="py-3 pr-4 text-slate-600">
                      {r.encadrant
                        ? `${r.encadrant.prenom} ${r.encadrant.nom}`
                        : '—'}
                    </td>
                    <td className="py-3 pr-4">
                      <span className={`badge ${s.color}`}>{s.label}</span>
                    </td>
                    <td className="py-3 pr-4 text-slate-600">{fmtDate(r.deposeLe)}</td>
                    <td className="py-3 pr-4 font-medium">
                      {r.noteEncadrant != null ? `${r.noteEncadrant}/20` : '—'}
                    </td>
                    <td className="py-3 pr-4 text-slate-600">
                      {r.slot ? fmtDate(r.slot.date) : '—'}
                    </td>
                    <td className="py-3 pr-4">
                      {r.fichierPath ? (
                        <Link
                          href={r.fichierPath}
                          target="_blank"
                          className="text-ensa hover:underline"
                        >
                          Ouvrir
                        </Link>
                      ) : (
                        <span className="text-slate-400">—</span>
                      )}
                    </td>
                  </tr>
                );
              })}
              {rapports.length === 0 && (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-slate-400">
                    Aucun rapport déposé.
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
