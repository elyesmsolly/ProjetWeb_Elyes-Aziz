import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../core/auth.service';
import { Icon } from './icon';
import { TraductionPipe } from '../core/i18n/i18n';

/** Espace gérant : barre latérale de la maquette + contenu. */
@Component({
  selector: 'app-pro-layout',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '(document:keydown.escape)': 'menu.set(false)' },
  imports: [RouterOutlet, RouterLink, RouterLinkActive, Icon, TraductionPipe],
  template: ` <div class="app">
    @if (menu()) {
      <button
        type="button"
        class="voile"
        (click)="menu.set(false)"
        [attr.aria-label]="'Fermer le menu' | t"
      ></button>
    }
    <!-- Le clic remonte des liens (Entrée au clavier aussi) : il ne fait que refermer le menu. -->
    <!-- eslint-disable-next-line @angular-eslint/template/click-events-have-key-events, @angular-eslint/template/interactive-supports-focus -->
    <aside
      class="side"
      [attr.aria-label]="'Espace pro' | t"
      [class.open]="menu()"
      (click)="menu.set(false)"
    >
      <a class="logo" routerLink="/"
        ><span class="logo-mark">D</span>Dourek <span class="badge primary">Pro</span></a
      >
      <div class="sep">{{ 'Établissement' | t }}</div>
      <a routerLink="/pro/tableau-de-bord" routerLinkActive="on"
        ><app-icon name="chart" />{{ 'Tableau de bord' | t }}</a
      >
      <a routerLink="/pro/employe"><app-icon name="users" />{{ 'File en direct' | t }}</a>
      <a routerLink="/pro/formulaire" routerLinkActive="on"
        ><app-icon name="form" />{{ 'Formulaire client' | t }}</a
      >
      <a routerLink="/pro/services" routerLinkActive="on"
        ><app-icon name="scissors" />{{ 'Services' | t }}</a
      >
      <a routerLink="/pro/equipe" routerLinkActive="on"
        ><app-icon name="monitor" />{{ 'Postes & employés' | t }}</a
      >
      <a [routerLink]="['/etablissements', auth.session()?.slug]"
        ><app-icon name="eye" />{{ 'Ma page publique' | t }}</a
      >
      <div class="sep">{{ 'Outils' | t }}</div>
      <a routerLink="/pro/employe"><app-icon name="monitor" />{{ 'Écran employé' | t }}</a>
      <a routerLink="/pro/qr-code" routerLinkActive="on"
        ><app-icon name="qr" />{{ 'QR code d’accueil' | t }}</a
      >
      <a routerLink="/pro/parametres" routerLinkActive="on"
        ><app-icon name="settings" />{{ 'Paramètres' | t }}</a
      >
      <div class="fill"></div>
      <button (click)="sortir()"><app-icon name="logout" />{{ 'Déconnexion' | t }}</button>
    </aside>
    <main id="contenu" tabindex="-1" class="content">
      <button
        class="burger btn ghost sm"
        (click)="menu.set(!menu())"
        [attr.aria-expanded]="menu()"
        [attr.aria-label]="'Menu de l’espace pro' | t"
      >
        <app-icon name="menu" />{{ 'Menu' | t }}
      </button>
      <router-outlet />
    </main>
  </div>`,
  styles: `
    .app {
      display: grid;
      grid-template-columns: 240px 1fr;
      min-height: 100vh;
      overflow-y: auto;
    }
    .side {
      background: var(--surface);
      border-inline-end: 1px solid var(--line);
      padding: 20px 16px;
      display: flex;
      flex-direction: column;
      gap: 4px;
      position: sticky;
      top: 0;
      height: 100vh;
    }
    .side .logo {
      margin: 0 8px 20px;
      font-size: 20px;
    }
    .side .badge {
      margin-inline-start: 2px;
    }
    .side > a,
    .side > button,
    .soon {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 10px 12px;
      border-radius: var(--radius);
      font-weight: 500;
      color: var(--muted);
      text-align: start;
      transition:
        background-color var(--t-fast) ease,
        color var(--t-fast) ease;
    }
    .side > a.on {
      background: var(--primary);
      color: #fff;
      font-weight: 600;
    }
    .side > a.on app-icon {
      color: var(--accent);
    }
    .soon {
      cursor: default;
    }
    .soon small {
      margin-inline-start: auto;
      font-size: 11px;
    }
    .sep {
      margin: 14px 12px 4px;
      font-size: 11px;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: var(--muted);
      font-weight: 700;
    }
    .fill {
      flex: 1;
    }
    .content {
      min-width: 0;
    }
    .burger {
      display: none;
    }
    @media (hover: hover) {
      .side > a:not(.on):hover,
      .side > button:hover {
        background: var(--tint);
        color: var(--text);
      }
    }
    @media (max-width: 900px) {
      .app {
        grid-template-columns: 1fr;
      }
      .side {
        position: fixed;
        z-index: 600;
        inset-inline-start: 0;
        top: 0;
        width: 260px;
        transform: translateX(-100%);
        visibility: hidden;
        transition:
          transform var(--t-ui) var(--ease-out),
          visibility var(--t-ui);
        box-shadow: var(--shadow-lift);
      }
      :host-context([dir='rtl']) .side:not(.open) {
        transform: translateX(100%);
      }
      .side.open {
        transform: none;
        visibility: visible;
      }
      .voile {
        position: fixed;
        inset: 0;
        z-index: 550;
        background: rgba(16, 31, 19, 0.4);
      }
      .burger {
        display: inline-flex;
        margin: 12px 16px 0;
      }
    }
  `,
})
export class ProLayout {
  protected readonly auth = inject(AuthService);
  private router = inject(Router);
  protected readonly menu = signal(false);

  sortir() {
    this.auth.fermer();
    this.router.navigateByUrl('/pro/connexion');
  }
}
