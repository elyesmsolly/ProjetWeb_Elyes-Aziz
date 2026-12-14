import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../core/auth.service';
import { TraductionPipe } from '../core/i18n/i18n';

@Component({
  selector: 'app-footer',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, TraductionPipe],
  template: ` <footer class="footer">
    <div class="container grid">
      <div>
        <div class="logo"><span class="logo-mark">D</span>Dourek</div>
        <p>
          {{ 'Faites la queue depuis chez vous.' | t }}<br />{{ 'Projet Web' | t }} · SUP’COM
          2026/2027<br />Med Elyes Msolly · Med Aziz Ghazouani
        </p>
      </div>
      <div>
        <h2>{{ 'Clients' | t }}</h2>
        <ul>
          @if (auth.connecte()) {
            <li>
              <a routerLink="/etablissements">{{ 'Trouver un établissement' | t }}</a>
            </li>
            <li>
              <a routerLink="/ticket">{{ 'Suivre mes tickets' | t }}</a>
            </li>
            <li>
              <a routerLink="/etablissements" fragment="assistant">{{
                'Recherche avec l’IA' | t
              }}</a>
            </li>
          } @else {
            <li>
              <a routerLink="/connexion">{{ 'Se connecter' | t }}</a>
            </li>
            <li>
              <a routerLink="/inscription">{{ 'Créer un compte' | t }}</a>
            </li>
          }
        </ul>
      </div>
      <div>
        <h2>{{ 'Professionnels' | t }}</h2>
        <ul>
          <li>
            <a routerLink="/pro/inscription">{{ 'Créer ma file' | t }}</a>
          </li>
          <li>
            <a routerLink="/pro/tableau-de-bord">{{ 'Tableau de bord' | t }}</a>
          </li>
          <li>
            <a routerLink="/pro/employe">{{ 'Écran employé' | t }}</a>
          </li>
        </ul>
      </div>
      <div>
        <h2>{{ 'Aide' | t }}</h2>
        <ul>
          <li>
            <a routerLink="/aide/faq">{{ 'FAQ' | t }}</a>
          </li>
          <li>
            <a routerLink="/aide/contact">{{ 'Contact' | t }}</a>
          </li>
          <li>
            <a routerLink="/aide/confidentialite">{{ 'Confidentialité' | t }}</a>
          </li>
        </ul>
      </div>
      <div class="copy">
        <span>{{ '© 2026 Dourek' | t }}</span><span>Français · العربية</span>
      </div>
    </div>
  </footer>`,
  styles: `
    .footer {
      background: var(--led);
      color: #b3c2ad;
      margin-top: 72px;
    }
    .grid {
      padding: 44px 0 24px;
      display: grid;
      grid-template-columns: 2fr 1fr 1fr 1fr;
      gap: 32px;
    }
    .logo {
      color: #fff;
      margin-bottom: 12px;
    }
    .logo-mark::after {
      border-color: var(--led);
    }
    h2 {
      color: #fff;
      font-size: 14px;
      letter-spacing: 0;
      margin-bottom: 12px;
      font-family: var(--font-display);
    }
    p,
    li {
      font-size: 13px;
      list-style: none;
      line-height: 2;
    }
    a {
      transition: color var(--t-fast) ease;
    }
    @media (hover: hover) {
      a:hover {
        color: #fff;
      }
    }
    .copy {
      grid-column: 1 / -1;
      border-top: 1px solid rgba(255, 255, 255, 0.15);
      padding-top: 16px;
      font-size: 12px;
      display: flex;
      justify-content: space-between;
      gap: 12px;
      flex-wrap: wrap;
    }
    @media (max-width: 760px) {
      .grid {
        grid-template-columns: 1fr 1fr;
      }
      .grid > div:first-child {
        grid-column: 1 / -1;
      }
    }
  `,
})
export class Footer {
  protected readonly auth = inject(AuthService);
}
