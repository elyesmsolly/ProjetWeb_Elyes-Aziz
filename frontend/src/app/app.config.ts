import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { ApplicationConfig, LOCALE_ID, provideBrowserGlobalErrorListeners } from '@angular/core';
import { registerLocaleData } from '@angular/common';
import localeArTn from '@angular/common/locales/ar-TN';
import localeFr from '@angular/common/locales/fr';
import {
  TitleStrategy,
  provideRouter,
  withComponentInputBinding,
  withInMemoryScrolling,
  withViewTransitions,
} from '@angular/router';
import { routes } from './app.routes';
import { jetonInterceptor } from './core/auth.service';
import { LOCALE, TitreTraduit } from './core/i18n/i18n';

registerLocaleData(localeFr);
registerLocaleData(localeArTn);

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(
      routes,
      withComponentInputBinding(),
      withInMemoryScrolling({ scrollPositionRestoration: 'top', anchorScrolling: 'enabled' }),
      withViewTransitions({ skipInitialTransition: true }),
    ),
    provideHttpClient(withInterceptors([jetonInterceptor])),
    { provide: LOCALE_ID, useValue: LOCALE },
    { provide: TitleStrategy, useClass: TitreTraduit },
  ],
};
