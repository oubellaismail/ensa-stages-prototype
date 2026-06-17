import './globals.css';
import Nav from '@/components/Nav';
import { getCurrentUser } from '@/lib/role';

export const metadata = {
  title: 'ENSA Agadir — Stages & Carrières',
  description: 'Plateforme Mobile-First ENSA — Module Stages & Carrières (Prototype)',
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();

  if (!user) {
    return (
      <html lang="fr">
        <body className="min-h-screen">{children}</body>
      </html>
    );
  }

  return (
    <html lang="fr">
      <body className="min-h-screen flex flex-col">
        <Nav />
        <main className="flex-1 max-w-7xl mx-auto w-full px-6 py-8">{children}</main>
        <footer className="border-t border-slate-200 bg-white py-4">
          <div className="max-w-7xl mx-auto px-6 text-xs text-slate-500 flex justify-between">
            <span>Prototype — Mini-Projet Transformation Digitale ENSA Agadir 2025-2026</span>
            <span>Filière SITCN — Démo M3 + M2</span>
          </div>
        </footer>
      </body>
    </html>
  );
}
