import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AdminApi } from '../../core/admin-api.service';
import { creerEcran } from '../../core/ecran';
import { EnteteEcran } from '../../shared/entete-ecran';
import { EtatChargement } from '../../shared/etat-chargement';
import { TraductionPipe } from '../../core/i18n/i18n';

/** Administration : Catégories. */
@Component({
  selector: 'app-admin-categories',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [EnteteEcran, EtatChargement, FormsModule, TraductionPipe],
  template: `
    <app-entete-ecran
      titre="Catégories"
      sousTitre="Les types créés par les gérants peuvent être renommés ou fusionnés"
    />
    <div class="gestion">
      @if (ecran.donnees(); as liste) {
        <ul class="card lignes">
          @for (c of liste; track $index) {
            <li>
              @if (c.libre && edition() === c.libelle) {
                <form class="ligne-form grow" (ngSubmit)="renommer(c.libelle)">
                  <div>
                    <label class="label" for="nouveau-nom">{{
                      'Nouveau nom de « {nom} »' | t: { nom: c.libelle }
                    }}</label>
                    <input
                      id="nouveau-nom"
                      class="input"
                      name="nouveau"
                      maxlength="40"
                      [(ngModel)]="nouveau"
                    />
                  </div>
                  <button
                    class="btn sm"
                    type="submit"
                    [disabled]="ecran.occupe() || !nouveau().trim()"
                  >
                    {{ 'Enregistrer' | t }}
                  </button>
                  <button class="btn ghost sm" type="button" (click)="edition.set(null)">
                    {{ 'Annuler' | t }}
                  </button>
                </form>
              } @else {
                <div class="grow">
                  <b>{{ c.libelle | t }}</b>
                  <div class="small muted">
                    {{ (c.libre ? 'Créée par un gérant' : 'Catégorie fixe de la plateforme') | t }}
                  </div>
                </div>
                <span class="badge">{{
                  (c.nombre > 1 ? '{n} établissements' : '{n} établissement') | t: { n: c.nombre }
                }}</span>
                @if (c.libre) {
                  <button
                    class="btn ghost sm"
                    type="button"
                    [attr.aria-label]="'Renommer {nom}' | t: { nom: c.libelle }"
                    (click)="edition.set(c.libelle); nouveau.set(c.libelle)"
                  >
                    {{ 'Renommer' | t }}
                  </button>
                }
              }
            </li>
          } @empty {
            <li class="muted">{{ 'Aucune catégorie.' | t }}</li>
          }
        </ul>
      } @else {
        <app-etat-chargement [erreur]="ecran.erreur()" (reessayer)="ecran.charger()" />
      }
    </div>
  `,
})
export class AdminCategories {
  protected readonly api = inject(AdminApi);
  protected readonly ecran = creerEcran(() => this.api.categories());
  protected readonly edition = signal<string | null>(null);
  protected readonly nouveau = signal('');

  protected renommer(ancien: string) {
    this.ecran.agir(
      this.api.renommerCategorie(ancien, this.nouveau().trim()),
      'Catégorie renommée.',
      () => this.edition.set(null),
    );
  }

  constructor() {
    this.ecran.charger();
  }
}
