import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class DeviceService {
  // Use matchMedia for more reliable viewport checks (handles devtools docking better)
  private _isMobile$ = new BehaviorSubject<boolean>(false);
  public isMobile$ = this._isMobile$.asObservable();
  private mql: MediaQueryList | null = null;

  constructor() {
    if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
      this.mql = window.matchMedia('(max-width: 767px)');
      this._isMobile$.next(this.mql.matches);
      // Modern browsers use addEventListener on MediaQueryList; fallback to addListener
      const handler = (e: MediaQueryListEvent | MediaQueryList) => {
        this._isMobile$.next((e as MediaQueryList).matches);
      };
      try {
        // @ts-ignore - some TS targets still have older typings
        this.mql.addEventListener('change', handler);
      } catch (err) {
        // fallback
        // @ts-ignore
        this.mql.addListener(handler);
      }
    } else if (typeof window !== 'undefined') {
      // Fallback to resize if matchMedia not available
      this._isMobile$.next(window.innerWidth <= 767);
      window.addEventListener('resize', () => this._isMobile$.next(window.innerWidth <= 767));
    } else {
      this._isMobile$.next(false);
    }
  }

  public get isMobile(): boolean {
    return this._isMobile$.value;
  }
}
