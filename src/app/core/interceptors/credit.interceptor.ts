import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { UserStateService } from '../services/user-state.service';

export const creditInterceptor: HttpInterceptorFn = (req, next) => {
  const userState = inject(UserStateService);

  if (req.url.includes('/ai/')) {
    // Deduct 1 credit for AI requests
    try {
      userState.consumeCredits(1);
    } catch (error) {
      console.error('Credit deduction failed:', error);
    }
  }

  return next(req);
};