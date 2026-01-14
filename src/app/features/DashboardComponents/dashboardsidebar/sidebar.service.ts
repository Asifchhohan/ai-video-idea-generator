import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class MobileMenuService {
  private _mobileMenuState$ = new BehaviorSubject<boolean>(false);
  public mobileMenuState$ = this._mobileMenuState$.asObservable();

  open() {
    if (typeof window !== 'undefined') console.debug('[MobileMenuService] open()');
    this._mobileMenuState$.next(true);
  }

  close() {
    if (typeof window !== 'undefined') console.debug('[MobileMenuService] close()');
    this._mobileMenuState$.next(false);
  }

  toggle() {
    if (typeof window !== 'undefined') console.debug('[MobileMenuService] toggle() ->', !this._mobileMenuState$.value);
    this._mobileMenuState$.next(!this._mobileMenuState$.value);
  }
}
