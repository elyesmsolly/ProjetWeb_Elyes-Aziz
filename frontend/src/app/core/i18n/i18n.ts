import { Injectable, Pipe, PipeTransform, inject } from '@angular/core';
import { RouterStateSnapshot, TitleStrategy } from '@angular/router';
import { Title } from '@angular/platform-browser';
import { AR } from './ar';

/**
 * Traduction français / arabe.
 *
 * Le français est la langue du code : chaque texte français sert de clé dans le dictionnaire
 * arabe (ar.ts). Un texte absent du dictionnaire reste en français, il ne disparaît jamais.
 * La langue est choisie au démarrage ; en changer recharge la page, si bien que tout le site
 * (textes calculés, cartes, titres d'onglet, dates) passe dans la nouvelle langue d'un coup.
 */
export type Langue = 'fr' | 'ar';

const CLE = 'dourek.langue';

function lireLangue(): Langue {
  try {
    return localStorage.getItem(CLE) === 'ar' ? 'ar' : 'fr';
  } catch {
    return 'fr';
  }
}

export const LANGUE: Langue = lireLangue();
export const ARABE = LANGUE === 'ar';

/** Identifiant de locale Angular (dates, nombres). ar-TN garde les chiffres 0-9 utilisés en Tunisie. */
export const LOCALE = ARABE ? 'ar-TN' : 'fr';

/** Pose la langue et le sens de lecture sur <html>. Appelé une fois, au démarrage. */
export function appliquerLangue() {
  document.documentElement.lang = LANGUE;
  document.documentElement.dir = ARABE ? 'rtl' : 'ltr';
}

/** Enregistre la langue choisie et recharge la page. */
export function changerLangue(langue: Langue) {
  if (langue === LANGUE) return;
  try {
    localStorage.setItem(CLE, langue);
  } catch {
    // Stockage bloqué (navigation privée) : la langue ne peut pas être retenue.
    return;
  }
  location.reload();
}

/**
 * Traduit un texte français. Les valeurs remplacent les repères {nom} :
 * t('Position {n}', { n: 4 }) donne « Position 4 » ou « الترتيب 4 ».
 */
export function t(
  texte: string,
  valeurs?: Record<string, string | number | null | undefined>,
): string {
  let resultat = ARABE ? (AR[texte] ?? texte) : texte;
  if (valeurs) {
    for (const [cle, valeur] of Object.entries(valeurs)) {
      resultat = resultat.split(`{${cle}}`).join(String(valeur ?? ''));
    }
  }
  return resultat;
}

/** Usage dans un gabarit : {{ 'Mes tickets' | t }} ou {{ 'Position {n}' | t: { n: pos } }}. */
@Pipe({ name: 't' })
export class TraductionPipe implements PipeTransform {
  transform(
    texte: string | null | undefined,
    valeurs?: Record<string, string | number | null | undefined>,
  ): string {
    return texte ? t(texte, valeurs) : '';
  }
}

/** Titre de l'onglet du navigateur, traduit à chaque changement de page. */
@Injectable()
export class TitreTraduit extends TitleStrategy {
  private readonly titre = inject(Title);

  override updateTitle(etat: RouterStateSnapshot) {
    const titre = this.buildTitle(etat);
    if (titre) this.titre.setTitle(t(titre));
  }
}
