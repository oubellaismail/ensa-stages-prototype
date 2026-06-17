export const STATUTS_CONVENTION: Record<string, { label: string; color: string; step: number }> = {
  BROUILLON:          { label: 'Brouillon',           color: 'bg-slate-200 text-slate-700',     step: 0 },
  ENVOYEE:            { label: 'Envoyée',             color: 'bg-blue-100 text-blue-800',       step: 1 },
  SIGNEE_ETUDIANT:    { label: 'Signée étudiant',     color: 'bg-indigo-100 text-indigo-800',   step: 2 },
  SIGNEE_ENTREPRISE:  { label: 'Signée entreprise',   color: 'bg-purple-100 text-purple-800',   step: 3 },
  SIGNEE_ADMIN:       { label: 'Signée administration', color: 'bg-orange-100 text-orange-800', step: 4 },
  VALIDEE:            { label: 'Validée',             color: 'bg-emerald-100 text-emerald-800', step: 5 },
  REJETEE:            { label: 'Rejetée',             color: 'bg-red-100 text-red-800',         step: -1 },
};

export const STATUTS_RAPPORT: Record<string, { label: string; color: string }> = {
  BROUILLON: { label: 'À déposer',     color: 'bg-slate-200 text-slate-700' },
  DEPOSE:    { label: 'Déposé',        color: 'bg-blue-100 text-blue-800' },
  VALIDE:    { label: 'Validé',        color: 'bg-emerald-100 text-emerald-800' },
  REJETE:    { label: 'À corriger',    color: 'bg-amber-100 text-amber-800' },
};

export function fmtDate(d: Date | string | null | undefined) {
  if (!d) return '—';
  return new Date(d).toLocaleDateString('fr-FR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function fmtDateTime(d: Date | string | null | undefined) {
  if (!d) return '—';
  return new Date(d).toLocaleString('fr-FR', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function joursOuvres(from: Date | string, to: Date | string): number {
  const a = new Date(from).getTime();
  const b = new Date(to).getTime();
  return Math.max(0, Math.round((b - a) / 86400000));
}
