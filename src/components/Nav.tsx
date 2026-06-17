import Link from 'next/link';
import { getCurrentUser } from '@/lib/role';
import { logoutAction } from '@/app/login/actions';

const ROLE_LABELS: Record<string, string> = {
  ETUDIANT: 'Étudiant',
  ENCADRANT: 'Encadrant',
  ADMIN: 'Administration',
};

export default async function Nav() {
  const user = await getCurrentUser();
  if (!user) return null;

  const navLinks =
    user.role === 'ETUDIANT'
      ? [
          { href: '/etudiant', label: 'Mon stage' },
          { href: '/etudiant/rapport', label: 'Rapport' },
          { href: '/etudiant/convention', label: 'Convention' },
        ]
      : user.role === 'ENCADRANT'
      ? [
          { href: '/encadrant', label: 'Mes étudiants' },
          { href: '/encadrant/rapports', label: 'Rapports à valider' },
        ]
      : user.role === 'ADMIN'
      ? [
          { href: '/admin', label: 'Tableau de bord' },
          { href: '/admin/conventions', label: 'Conventions' },
          { href: '/admin/rapports', label: 'Rapports' },
          { href: '/admin/soutenances', label: 'Soutenances' },
        ]
      : [];

  const home =
    user.role === 'ETUDIANT'
      ? '/etudiant'
      : user.role === 'ENCADRANT'
      ? '/encadrant'
      : '/admin';

  return (
    <header className="bg-ensa text-white shadow-md">
      <div className="max-w-7xl mx-auto px-6 py-3 flex items-center justify-between gap-4">
        <Link href={home} className="flex items-center gap-3">
          <div className="bg-white text-ensa rounded w-9 h-9 flex items-center justify-center font-bold">
            E
          </div>
          <div>
            <div className="font-bold text-sm leading-tight">ENSA Agadir</div>
            <div className="text-xs text-blue-100 leading-tight">Stages &amp; Carrières</div>
          </div>
        </Link>

        <nav className="flex items-center gap-1 flex-1 justify-center">
          {navLinks.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="px-3 py-1.5 rounded text-sm hover:bg-white/10"
            >
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <div className="text-right hidden md:block">
            <div className="text-sm font-medium leading-tight">
              {user.prenom} {user.nom}
            </div>
            <div className="text-xs text-blue-100 leading-tight">
              {ROLE_LABELS[user.role] ?? user.role}
              {user.filiere ? ` — ${user.filiere}` : ''}
            </div>
          </div>
          <form action={logoutAction}>
            <button
              type="submit"
              className="text-sm bg-white/10 hover:bg-white/20 border border-white/20 rounded px-3 py-1.5"
            >
              Déconnexion
            </button>
          </form>
        </div>
      </div>
    </header>
  );
}
