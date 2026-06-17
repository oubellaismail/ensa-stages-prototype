import Link from 'next/link';
import { getCurrentUser } from '@/lib/role';
import { prisma } from '@/lib/db';
import { joursOuvres } from '@/lib/format';

export default async function AdminHome() {
  const user = await getCurrentUser();
  if (!user || user.role !== 'ADMIN') {
    return <div className="card">Profil administration requis.</div>;
  }

  const [etudiants, conventions, rapports, slots] = await Promise.all([
    prisma.user.findMany({ where: { role: 'ETUDIANT' } }),
    prisma.convention.findMany(),
    prisma.rapport.findMany(),
    prisma.soutenanceSlot.findMany(),
  ]);

  const validees = conventions.filter((c) => c.statut === 'VALIDEE');
  const delais = validees
    .filter((c) => c.valideeLe)
    .map((c) => joursOuvres(c.creeLe, c.valideeLe!));
  const delaiMoyen = delais.length
    ? Math.round((delais.reduce((a, b) => a + b, 0) / delais.length) * 10) / 10
    : null;
  const sousCible = delais.filter((d) => d <= 5).length;
  const pctSousCible = delais.length
    ? Math.round((sousCible / delais.length) * 100)
    : 0;

  const etudiantsAccompagnes = conventions.filter(
    (c) => c.statut !== 'BROUILLON' && c.statut !== 'REJETEE'
  ).length;
  const pctAccompagnes = etudiants.length
    ? Math.round((etudiantsAccompagnes / etudiants.length) * 100)
    : 0;

  const rapportsValides = rapports.filter((r) => r.statut === 'VALIDE').length;
  const rapportsEnAttente = rapports.filter((r) => r.statut === 'DEPOSE').length;
  const soutenancesPlanifiees = slots.filter((s) => s.rapportId).length;

  const Kpi = ({
    label,
    value,
    target,
    ok,
    sub,
  }: {
    label: string;
    value: string;
    target?: string;
    ok?: boolean;
    sub?: string;
  }) => (
    <div className="card">
      <div className="text-xs text-slate-500 uppercase tracking-wide">{label}</div>
      <div className="text-3xl font-bold text-ensa mt-2">{value}</div>
      {sub && <div className="text-xs text-slate-500 mt-1">{sub}</div>}
      {target && (
        <div
          className={`text-xs mt-2 font-medium ${
            ok ? 'text-emerald-700' : 'text-amber-700'
          }`}
        >
          Cible SMART : {target} {ok ? '(atteinte)' : '(en cours)'}
        </div>
      )}
    </div>
  );

  return (
    <div className="space-y-6">
      <div>
        <div className="text-xs text-slate-500">Espace Administration · M6 — Pilotage</div>
        <h1 className="text-2xl font-bold text-ensa">Tableau de bord</h1>
        <div className="text-sm text-slate-600">
          {user.prenom} {user.nom} · Vue d'ensemble du dispositif stages
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Kpi
          label="Délai signature moyen"
          value={delaiMoyen !== null ? `${delaiMoyen} j` : '—'}
          target="< 5 jours"
          ok={delaiMoyen !== null && delaiMoyen < 5}
          sub={`${validees.length} convention(s) validée(s)`}
        />
        <Kpi
          label="Étudiants accompagnés"
          value={`${pctAccompagnes}%`}
          target="≥ 60%"
          ok={pctAccompagnes >= 60}
          sub={`${etudiantsAccompagnes}/${etudiants.length} étudiants`}
        />
        <Kpi
          label="Conventions sous délai"
          value={`${pctSousCible}%`}
          target="≥ 80%"
          ok={pctSousCible >= 80}
          sub={`${sousCible}/${delais.length} sous 5 j`}
        />
        <Kpi
          label="Rapports validés"
          value={`${rapportsValides}`}
          sub={`${rapportsEnAttente} en attente · ${soutenancesPlanifiees} soutenances`}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Link href="/admin/conventions" className="card hover:shadow-md transition">
          <div className="text-xs text-slate-500 uppercase">Module M2</div>
          <div className="text-lg font-semibold mt-1">Conventions</div>
          <div className="text-sm text-slate-600 mt-2">
            {conventions.length} convention(s) ·{' '}
            {conventions.filter((c) => c.statut === 'SIGNEE_ENTREPRISE').length} à signer
            par l'administration
          </div>
          <div className="text-ensa font-medium text-sm mt-3">Gérer →</div>
        </Link>

        <Link href="/admin/rapports" className="card hover:shadow-md transition">
          <div className="text-xs text-slate-500 uppercase">Module M3</div>
          <div className="text-lg font-semibold mt-1">Rapports</div>
          <div className="text-sm text-slate-600 mt-2">
            {rapports.length} rapport(s) · {rapportsEnAttente} en attente d'évaluation
          </div>
          <div className="text-ensa font-medium text-sm mt-3">Consulter →</div>
        </Link>

        <Link href="/admin/soutenances" className="card hover:shadow-md transition">
          <div className="text-xs text-slate-500 uppercase">Module M3</div>
          <div className="text-lg font-semibold mt-1">Soutenances</div>
          <div className="text-sm text-slate-600 mt-2">
            {soutenancesPlanifiees}/{slots.length} créneaux occupés
          </div>
          <div className="text-ensa font-medium text-sm mt-3">Planifier →</div>
        </Link>
      </div>

      <div className="card">
        <h2 className="text-lg font-semibold mb-2">Suivi cibles SMART</h2>
        <p className="text-sm text-slate-600 mb-3">
          Objectifs définis dans la fiche solution (le_core SWOT → M2/M3/M6).
        </p>
        <ul className="text-sm space-y-2">
          <li>
            <b>O5</b> — Délai moyen signature convention &lt; 5 jours ouvrés :{' '}
            <span className={delaiMoyen !== null && delaiMoyen < 5 ? 'text-emerald-700' : 'text-amber-700'}>
              {delaiMoyen !== null ? `${delaiMoyen} j` : 'aucune donnée'}
            </span>
          </li>
          <li>
            <b>O1</b> — ≥ 60% étudiants accompagnés via la plateforme :{' '}
            <span className={pctAccompagnes >= 60 ? 'text-emerald-700' : 'text-amber-700'}>
              {pctAccompagnes}%
            </span>
          </li>
          <li>
            <b>W4</b> — Réduction des rapports/soutenances perdus :{' '}
            <span className="text-slate-700">
              0 perte (tout passe par la plateforme)
            </span>
          </li>
        </ul>
      </div>
    </div>
  );
}
