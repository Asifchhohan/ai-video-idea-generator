import { ApplicationConfig, importProvidersFrom, provideZoneChangeDetection } from '@angular/core';
import { provideRouter } from '@angular/router';
import { routes } from './app.routes';
import { provideClientHydration } from '@angular/platform-browser';
import { provideHttpClient, withFetch, withInterceptors } from '@angular/common/http';
import { AuthInterceptor } from './core/interceptors/auth.interceptor';
import { creditInterceptor } from './core/interceptors/credit.interceptor';
import { FormsModule } from '@angular/forms';
import { NotifierModule, NotifierService } from 'angular-notifier';

export const appConfig: ApplicationConfig = {
  providers: [provideZoneChangeDetection({ eventCoalescing: true }),
     provideRouter(routes), 
     provideClientHydration(),
     provideHttpClient(withInterceptors([AuthInterceptor, creditInterceptor])),
    //  importProvidersFrom(FormsModule), // ✅ Correct way to enable ngModel
     provideHttpClient(withFetch()),
     importProvidersFrom(NotifierModule.withConfig({
       position: {
         horizontal: {
           position: 'left',
           distance: 12
         },
         vertical: {
           position: 'top',
           distance: 100,
           gap: 10
         }
       },
       theme: 'material',
       behaviour: {
         autoHide: 5000,
         onClick: false,
         onMouseover: 'pauseAutoHide',
         showDismissButton: true,
         stacking: 4
       },
       animations: {
         enabled: true,
         show: {
           preset: 'slide',
           speed: 300,
           easing: 'ease'
         },
         hide: {
           preset: 'fade',
           speed: 300,
           easing: 'ease'
         },
         shift: {
           speed: 300,
           easing: 'ease'
         },
         overlap: 150
       }
     })),
     NotifierService

    ]
};
