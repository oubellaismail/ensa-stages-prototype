import Link from 'next/link';
import { getCurrentUser } from '@/lib/role';
import { prisma } from '@/lib/db';

export default async function Home() {
  const user = await getCurrentUser();
  const [nbConv, nbRapport, nbSlot] = await Promise.all([
    prisma.convention.count(),
    prisma.rapport.count(),
    prisma.soutenanceSlot.count(),
  ]);

  return (
    <div className="space-y-8">
      <section className="bg-gradient-to-br from-ensa to-ensa-light text-white rounded-xl p-10">
        <div className="max-w-3xl">
          <div className="text-xs tracking-widest opacity-80 mb-2">PROTOTYPE — PHASE 3 / BONUS</div>
          <h1 className="text-3xl font-bold mb-3">
            Mobile-First ENSA — Module Stages &amp; Carrières
          </h1>
          <p className="text-blue-50 mb-6">
            Démonstration interactive des modules <b>M3 (Dépôt rapport + Soutenance)</b> et{' '}
            <b>M2 (Signature électronique de convention)</b>, conformes aux quick wins 90 jours de
            la fiche solution.
          </p>
          {!user && (
            <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4 border border-white/20">
              <p className="text-sm">
                Connectez-vous avec un compte de démonstration pour explorer la plateforme.
              </p>
            </div>
          )}
          {user && (
            <div className="flex gap-3 flex-wrap">
              <Link
                href={
                  user.role === 'ETUDIANT'
                    ? '/etudiant'
                    : user.role === 'ENCADRANT'
                    ? '/encadrant'
                    : '/admin'
                }
                className="bg-white text-ensa font-semibold px-5 py-2.5 rounded-md hover:bg-blue-50"
              >
                Accéder à mon espace →
              </Link>
            </div>
          )}
        </div>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="card">
          <div className="text-3xl font-bold text-ensa">{nbConv}</div>
          <div className="text-sm text-slate-600 mt-1">Conventions de stage en circulation</div>
        </div>
        <div className="card">
          <div className="text-3xl font-bold text-ensa">{nbRapport}</div>
          <div className="text-sm text-slate-600 mt-1">Rapports en cours de cycle</div>
        </div>
        <div className="card">
          <div className="text-3xl font-bold text-ensa">{nbSlot}</div>
          <div className="text-sm text-slate-600 mt-1">Créneaux de soutenance ouverts</div>
        </div>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="card">
          <div className="badge bg-emerald-100 text-emerald-700 mb-2">M3 — Quick Win 90j</div>
          <h2 className="text-lg font-semibold mb-2">Dépôt rapport &amp; planification soutenance</h2>
          <p className="text-sm text-slate-600 mb-3">
            Répond à <b>W4</b> (fluidité 2,83/5), <b>O1</b> (55 % demandent un dépôt numérique) et{' '}
            <b>O5</b> (25 % veulent planifier en ligne).
          </p>
          <ul className="text-xs text-slate-500 space-y-1">
            <li>• Étudiant : dépose son rapport et choisit son créneau de soutenance.</li>
            <li>• Encadrant : visualise, note, valide ou demande des corrections.</li>
            <li>• Admin : voit l'état complet du cycle.</li>
          </ul>
        </div>

        <div className="card">
          <div className="badge bg-indigo-100 text-indigo-700 mb-2">M2 lite — Pilote 90j</div>
          <h2 className="text-lg font-semibold mb-2">Convention électronique tripartite</h2>
          <p className="text-sm text-slate-600 mb-3">
            Répond à <b>W3</b> (délais de signature — problème #1, 35 %) et <b>T2</b> (étudiants
            non-résidents).
          </p>
          <ul className="text-xs text-slate-500 space-y-1">
            <li>• Pipeline : Brouillon → Étudiant → Entreprise → Admin → Validée.</li>
            <li>• Horodatage des signatures pour mesurer le délai moyen.</li>
            <li>• Cible SMART : moins de 5 jours ouvrés (vs problème #1 actuel).</li>
          </ul>
        </div>
      </section>
    </div>
  );
}
