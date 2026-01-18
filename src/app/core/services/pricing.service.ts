import { Injectable } from '@angular/core';
import { Plan } from '../models/plan.model';
import { Addon } from '../models/addon.model';
import { UserStateService } from './user-state.service';

@Injectable({ providedIn: 'root' })
export class PricingService {
  private plans: Plan[] = [
    {
      id: 'free',
      name: 'Free',
      monthlyCredits: 3,
      priceMonthly: 0
    },
    {
      id: 'boost',
      name: 'Boost',
      monthlyCredits: 1000, // unlimited, but set high
      priceMonthly: 17
    },
    {
      id: 'max',
      name: 'Max',
      monthlyCredits: 1600, // unlimited + 600
      priceMonthly: 39
    }
  ];

  private addons: Addon[] = [
    { id: 'extra100', name: 'Extra 100 Credits', credits: 100, price: 5 },
    { id: 'extra500', name: 'Extra 500 Credits', credits: 500, price: 20 }
  ];

  constructor(private userState: UserStateService) {}

  getPlans(): Plan[] {
    return this.plans;
  }

  getPlan(planId: string): Plan | undefined {
    return this.plans.find(p => p.id === planId);
  }

  getAddons(): Addon[] {
    return this.addons;
  }

  purchasePlan(planId: string) {
    const plan = this.plans.find(p => p.id === planId);
    if (plan) {
      this.userState.setPlan(plan);
    }
  }

  purchaseAddon(addonName: string) {
    const addon = this.addons.find(a => a.name === addonName);
    if (addon) {
      this.userState.addAddon(addon);
    }
  }
}
