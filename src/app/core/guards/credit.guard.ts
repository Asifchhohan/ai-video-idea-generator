import { Injectable } from '@angular/core';
import { CanActivate, Router } from '@angular/router';
import { UserStateService } from '../services/user-state.service';

@Injectable({
  providedIn: 'root'
})
export class CreditGuard implements CanActivate {
  constructor(private userState: UserStateService, private router: Router) {}

  canActivate(): boolean {
    const user = this.userState.user;
    if (user && user.credits > 0) {
      return true;
    } else {
      alert('Insufficient credits. Please purchase more credits.');
      this.router.navigate(['/pricing']);
      return false;
    }
  }
}