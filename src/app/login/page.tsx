import { redirect } from 'next/navigation';
import { getCurrentUserId, DEMO_PASSWORD } from '@/lib/role';
import { prisma } from '@/lib/db';
import { loginAction } from './actions';

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ err?: string; email?: string }>;
}) {
  const uid = await getCurrentUserId();
  if (uid) {
    const u = await prisma.user.findUnique({ where: { id: uid } });
    if (u) {
      if (u.role === 'ETUDIANT') redirect('/etudiant');
      if (u.role === 'ENCADRANT') redirect('/encadrant');
      if (u.role === 'ADMIN') redirect('/admin');
    }
  }

  const { err, email } = await searchParams;

  const demoAccounts = [
    { role: 'Administration', email: 'scolarite@ensa-agadir.ma' },
    { role: 'Encadrant SITCN', email: 'h.amrani@ensa-agadir.ma' },
    { role: 'Encadrant SDBDIA', email: 'f.zaidi@ensa-agadir.ma' },
    { role: 'Étudiant SITCN', email: 'k.benjelloun@etu.ensa-agadir.ma' },
    { role: 'Étudiant SDBDIA', email: 'y.bouhaddou@etu.ensa-agadir.ma' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-ensa to-ensa-light flex items-center justify-center p-6">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-8 space-y-6">
        <div className="text-center">
          <div className="inline-flex items-center gap-3 mb-3">
            <div className="bg-ensa text-white rounded w-10 h-10 flex items-center justify-center font-bold">
              E
            </div>
            <div className="text-left">
              <div className="font-bold text-ensa">ENSA Agadir</div>
              <div className="text-xs text-slate-500">Stages &amp; Carrières</div>
            </div>
          </div>
          <h1 className="text-xl font-bold text-slate-800">Connexion</h1>
          <p className="text-xs text-slate-500 mt-1">
            Plateforme de gestion des stages — Prototype
          </p>
        </div>

        {err && (
          <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded p-3">
            {err}
          </div>
        )}

        <form action={loginAction} className="space-y-3">
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Adresse email
            </label>
            <input
              type="email"
              name="email"
              defaultValue={email ?? ''}
              required
              className="w-full border border-slate-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-ensa"
              placeholder="prenom.nom@ensa-agadir.ma"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Mot de passe
            </label>
            <input
              type="password"
              name="password"
              required
              className="w-full border border-slate-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-ensa"
              placeholder="********"
            />
          </div>
          <button
            type="submit"
            className="w-full bg-ensa text-white font-semibold rounded py-2.5 hover:bg-ensa-light transition"
          >
            Se connecter
          </button>
        </form>

        <div className="border-t border-slate-200 pt-4">
          <div className="text-xs font-semibold text-slate-700 mb-2">
            Comptes de démonstration
          </div>
          <div className="text-xs text-slate-500 mb-2">
            Mot de passe commun : <code className="bg-slate-100 px-1.5 py-0.5 rounded text-ensa font-mono">{DEMO_PASSWORD}</code>
          </div>
          <ul className="text-xs space-y-1">
            {demoAccounts.map((a) => (
              <li key={a.email} className="flex justify-between gap-2">
                <span className="text-slate-600">{a.role}</span>
                <code className="font-mono text-slate-700">{a.email}</code>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
