import { getCurrentUser } from '@/lib/role';
import { prisma } from '@/lib/db';
import { fmtDate } from '@/lib/format';

export default async function AdminSoutenancesPage() {
  const user = await getCurrentUser();
  if (!user || user.role !== 'ADMIN') {
    return <div className="card">Profil administration requis.</div>;
  }

  const slots = await prisma.soutenanceSlot.findMany({
    include: { rapport: { include: { etudiant: true, encadrant: true } } },
    orderBy: [{ date: 'asc' }],
  });

  const byDate = new Map<string, typeof slots>();
  for (const s of slots) {
    const k = fmtDate(s.date);
    if (!byDate.has(k)) byDate.set(k, []);
    byDate.get(k)!.push(s);
  }

  const occupes = slots.filter((s) => s.rapportId).length;

  const fmtHeure = (d: Date | string) =>
    new Date(d).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });

  return (
    <div className="space-y-6">
      <div>
        <div className="text-xs text-slate-500">Administration · Module M3</div>
        <h1 className="text-2xl font-bold text-ensa">Planning des soutenances</h1>
        <div className="text-sm text-slate-600">
          {occupes}/{slots.length} créneaux occupés
        </div>
      </div>

      <div className="space-y-4">
        {Array.from(byDate.entries()).map(([date, items]) => (
          <div key={date} className="card">
            <h2 className="text-lg font-semibold mb-3 text-ensa">{date}</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {items.map((s) => (
                <div
                  key={s.id}
                  className={`border rounded-lg p-3 text-sm ${
                    s.rapport
                      ? 'border-ensa bg-blue-50'
                      : 'border-dashed border-slate-300 bg-slate-50'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="font-semibold">{fmtHeure(s.date)}</div>
                    <div className="text-xs text-slate-500">Salle {s.salle}</div>
                  </div>
                  {s.rapport ? (
                    <div className="mt-2">
                      <div className="font-medium">
                        {s.rapport.etudiant.prenom} {s.rapport.etudiant.nom}
                      </div>
                      <div className="text-xs text-slate-600">{s.rapport.titre}</div>
                      {s.rapport.encadrant && (
                        <div className="text-xs text-slate-500 mt-1">
                          Jury : {s.rapport.encadrant.prenom} {s.rapport.encadrant.nom}
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="mt-2 text-xs text-slate-400 italic">
                      Créneau libre
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        ))}
        {slots.length === 0 && (
          <div className="card text-center text-slate-400">
            Aucun créneau planifié.
          </div>
        )}
      </div>
    </div>
  );
}
