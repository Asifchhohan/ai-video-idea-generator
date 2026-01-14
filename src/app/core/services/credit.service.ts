import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { UserStateService } from './user-state.service';
import { UsageStats } from '../models/usage-stats.model';

@Injectable({ providedIn: 'root' })
export class CreditService {
  constructor(private userState: UserStateService) {}

  useFeature(cost: number, usageType: keyof UsageStats): boolean {
    try {
      this.userState.consumeCredits(cost);
      this.userState.incrementUsage(usageType);
      return true;
    } catch (error) {
      console.error('Insufficient credits:', error);
      return false;
    }
  }

  getCredits(): Observable<number> {
    return new Observable(observer => {
      this.userState.user$.subscribe(user => {
        observer.next(user?.credits || 0);
      });
    });
  }

  getCurrentCredits(): number {
    return this.userState.user?.credits || 0;
  }
}
