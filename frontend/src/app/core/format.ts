import { ARABE, t } from './i18n/i18n';

// Petites fonctions d'affichage (français ou arabe, selon la langue choisie).

export function heure(iso: string | Date | null | undefined): string {
  if (!iso) return '—';
  const d = typeof iso === 'string' ? new Date(iso) : iso;
  const minutes = String(d.getMinutes()).padStart(2, '0');
  return ARABE ? `${d.getHours()}:${minutes}` : `${d.getHours()} h ${minutes}`;
}

export function distance(km: number): string {
  return km < 0.975
    ? t('{n} m', { n: Math.max(50, Math.round((km * 1000) / 50) * 50) })
    : t('{n} km', { n: km.toFixed(1).replace('.', ',') });
}

export function note(n: number): string {
  return n.toFixed(1).replace('.', ',');
}

export function minutesDepuis(iso: string | null): number {
  return iso ? Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60000)) : 0;
}

export function prix(p: number): string {
  return p === 0
    ? t('Gratuit')
    : t('{n} DT', { n: p.toLocaleString('fr-FR', { maximumFractionDigits: 3 }) });
}

export function badgeAttente(min: number): 'ok' | 'warn' | 'danger' {
  return min <= 20 ? 'ok' : min <= 45 ? 'warn' : 'danger';
}

/** Icône d'un type d'établissement. Pour « Autres », le type libre saisi par le gérant donne un indice (« Café »). */
export function icone(categorie: string, libelle = ''): string {
  if (categorie === 'AUTRE') return /caf|th[ée]|jus|boisson/i.test(libelle) ? 'cup' : 'store';
  return (
    ({ LABORATOIRE: 'flask', AGENCE: 'bank', ADMINISTRATION: 'form' } as Record<string, string>)[
      categorie
    ] ?? 'scissors'
  );
}

/** Nom de poste enregistré en français (« Poste 2 · Sami ») : le mot « Poste » est traduit. */
export function poste(texte: string | null | undefined): string {
  return (texte ?? '').replace(/Poste (\d+)/g, (_, n) => t('Poste {n}', { n }));
}

const JOURS: Record<string, string> = {
  Lun: 'الإثنين',
  Mar: 'الثلاثاء',
  Mer: 'الأربعاء',
  Jeu: 'الخميس',
  Ven: 'الجمعة',
  Sam: 'السبت',
  Dim: 'الأحد',
};

/** Une ligne d'horaires saisie en français (« Lun – Sam : 9 h – 20 h »), dans la langue du site. */
export function horaire(ligne: string): string {
  if (!ARABE) return ligne;
  return ligne
    .replace(/Tous les jours/g, 'كل الأيام')
    .replace(/Dimanche/g, 'الأحد')
    .replace(/\b(Lun|Mar|Mer|Jeu|Ven|Sam|Dim)\b/g, (j) => JOURS[j])
    .replace(/(\d{1,2}) h/g, '$1:00')
    .replace(/fermé/gi, 'مغلق')
    .replace(/ : /g, ': ');
}
