import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { EMPTY, catchError, forkJoin, switchMap } from 'rxjs';
import { ApiService, messageErreur } from '../../core/api.service';
import { AuthService } from '../../core/auth.service';
import { heure, minutesDepuis, poste } from '../../core/format';
import { EtatFile, Statistiques, TicketLigne } from '../../core/models';
import { TempsReelService } from '../../core/temps-reel.service';
import { ToastService } from '../../core/toast.service';
import { Icon } from '../../shared/icon';
import { TraductionPipe, t } from '../../core/i18n/i18n';

@Component({
  selector: 'app-tableau-de-bord',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, Icon, DatePipe, TraductionPipe],
  templateUrl: './tableau-de-bord.html',
  styleUrl: './tableau-de-bord.css',
})
export class TableauDeBord {
  private api = inject(ApiService);
  private toast = inject(ToastService);
  protected readonly auth = inject(AuthService);

  protected readonly stats = signal<Statistiques | null>(null);
  protected readonly etat = signal<EtatFile | null>(null);
  protected readonly erreur = signal<string | null>(null);
  protected readonly aujourdhui = new Date();
  protected readonly heure = heure;
  protected readonly poste = poste;

  protected readonly heureActuelle = new Date().getHours();
  protected readonly maxAffluence = computed(() =>
    Math.max(1, ...(this.stats()?.affluence.map((a) => a.nombre) ?? [1])),
  );
  protected readonly lignes = computed(() => {
    const e = this.etat();
    const s = this.stats();
    if (!e) return [];
    return [...e.enCours, ...e.enAttente, ...(s?.derniers ?? [])];
  });

  constructor() {
    const s = this.auth.session()!;
    inject(TempsReelService)
      .file(s.etablissementId!)
      .pipe(
        switchMap(() =>
          forkJoin([this.api.statistiques(), this.api.etatFile()]).pipe(
            catchError((e) => {
              this.erreur.set(messageErreur(e));
              return EMPTY;
            }),
          ),
        ),
        takeUntilDestroyed(),
      )
      .subscribe(([st, et]) => {
        this.stats.set(st);
        this.etat.set(et);
        this.erreur.set(null);
      });
  }

  pause() {
    const e = this.etat();
    if (!e) return;
    this.api.ouverture(!e.fileOuverte).subscribe({
      next: (x) => {
        this.etat.set(x);
        this.toast.afficher(
          x.fileOuverte ? 'File rouverte.' : 'File en pause : plus de nouveaux tickets.',
        );
      },
      error: (err) => this.toast.afficher(messageErreur(err), true),
    });
  }

  statut(ticket: TicketLigne, i: number): { texte: string; cls: string } {
    switch (ticket.statut) {
      case 'APPELE':
        return {
          texte: t('En service · {poste}', { poste: poste(ticket.poste?.split(' · ')[0]) }),
          cls: 'ok',
        };
      case 'SERVI':
        return { texte: 'Servi', cls: '' };
      case 'ABSENT':
        return { texte: 'Absent', cls: 'danger' };
      default:
        if (i === (this.etat()?.enCours.length ?? 0)) return { texte: 'Suivant', cls: 'primary' };
        return ticket.prioritaire
          ? { texte: 'Prioritaire', cls: 'warn' }
          : { texte: 'En attente', cls: '' };
    }
  }

  attente(ticket: TicketLigne) {
    if (ticket.statut === 'EN_ATTENTE') return t('{n} min', { n: minutesDepuis(ticket.creeLe) });
    if (ticket.appeleLe) {
      const debut = new Date(ticket.creeLe).getTime();
      const appel = new Date(ticket.appeleLe).getTime();
      return t('{n} min', { n: Math.max(0, Math.round((appel - debut) / 60000)) });
    }
    return '—';
  }
}
