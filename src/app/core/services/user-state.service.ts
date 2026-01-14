import { Injectable, Inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { BehaviorSubject, Observable } from 'rxjs';
import { User, Plan, Addon } from '../models/user.model';
import { UsageStats } from '../models/usage-stats.model';

@Injectable({
  providedIn: 'root'
})
export class UserStateService {
  private userSubject = new BehaviorSubject<User | null>(null);
  public user$: Observable<User | null> = this.userSubject.asObservable();

  constructor(@Inject(PLATFORM_ID) private platformId: Object) {
    // Load from localStorage or API
    this.loadUser();
  }

  private saveUserToStorage(user: User | null) {
    if (isPlatformBrowser(this.platformId) && user) {
      localStorage.setItem('userState', JSON.stringify(user));
    }
  }

  private loadUser() {
    // Check if user is logged in via localStorage
    if (isPlatformBrowser(this.platformId)) {
      const token = localStorage.getItem('jwtToken');
      const email = localStorage.getItem('user_email');
      const savedUser = localStorage.getItem('userState');

      if (token && email) {
        let user: User;

        if (savedUser) {
          // Load existing user data
          user = JSON.parse(savedUser);
          // Ensure email is up to date
          user.email = email;
        } else {
          // Create new user with defaults
          user = {
            id: '1',
            name: 'Demo User',
            email: email,
            plan: null,
            credits: 100, // Default for logged in users
            addons: [],
            usageStats: {
              aiIdeasGenerated: 0,
              titlesGenerated: 0,
              descriptionsGenerated: 0,
              thumbnailAnalysis: 0,
              searches: 0,
              videoScoreAnalysis: 0,
              fullVideoAnalysis: 0
            }
          };
        }
        this.userSubject.next(user);
      }
    }
  }

  get user(): User | null {
    return this.userSubject.value;
  }

  setUser(user: User | null) {
    this.userSubject.next(user);
    // Save to localStorage or API
  }

  setPlan(plan: Plan) {
    const currentUser = this.user;
    if (currentUser) {
      currentUser.plan = plan;
      currentUser.credits += plan.monthlyCredits;
      this.saveUserToStorage(currentUser);
      this.userSubject.next(currentUser);
    }
  }

  addAddon(addon: Addon) {
    const currentUser = this.user;
    if (currentUser) {
      currentUser.addons.push(addon);
      currentUser.credits += addon.credits;
      this.saveUserToStorage(currentUser);
      this.userSubject.next(currentUser);
    }
  }

  consumeCredits(amount: number) {
    const currentUser = this.user;
    if (!currentUser || currentUser.credits < amount) {
      throw new Error('Insufficient credits');
    }
    currentUser.credits -= amount;
    this.saveUserToStorage(currentUser);
    this.userSubject.next(currentUser);
  }

  incrementUsage(type: keyof UsageStats) {
    const currentUser = this.user;
    if (currentUser) {
      currentUser.usageStats[type]++;
      this.saveUserToStorage(currentUser);
      this.userSubject.next(currentUser);
    }
  }

  updateCredits(credits: number) {
    const currentUser = this.user;
    if (currentUser) {
      currentUser.credits = credits;
      this.saveUserToStorage(currentUser);
      this.userSubject.next(currentUser);
    }
  }

  updateUserInfo(info: { name: string; email: string; phone?: string; address?: string }) {
    const currentUser = this.user;
    if (currentUser) {
      currentUser.name = info.name;
      currentUser.email = info.email;
      // Add phone and address if needed in User model
      this.saveUserToStorage(currentUser);
      this.userSubject.next(currentUser);
    }
  }
}