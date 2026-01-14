import { UsageStats } from './usage-stats.model';

export interface User {
  id: string;
  name: string;
  email: string;
  plan: Plan | null;
  credits: number;
  addons: Addon[];
  usageStats: UsageStats;
}

export interface Plan {
  id: string;
  name: string;
  monthlyCredits: number;
}

export interface Addon {
  name: string;
  credits: number;
}