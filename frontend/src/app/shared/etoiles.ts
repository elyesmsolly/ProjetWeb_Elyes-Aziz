import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { TraductionPipe } from '../core/i18n/i18n';

/** Note affichée en étoiles, avec le chiffre pour les lecteurs d'écran. */
@Component({
  selector: 'app-etoiles',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TraductionPipe],
  template: `
    <span aria-hidden="true"
      >{{ '★★★★★'.slice(0, note())
      }}<span class="vides">{{ '☆☆☆☆☆'.slice(0, 5 - note()) }}</span></span
    >
    <span class="sr-only">{{ '{n} sur 5' | t: { n: note() } }}</span>
  `,
  styles: `
    :host {
      color: var(--warn);
      letter-spacing: 2px;
    }
    .vides {
      color: var(--muted);
    }
  `,
})
export class Etoiles {
  readonly note = input.required<number>();
}
