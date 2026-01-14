import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { DeviceService } from '../../../shared/services/device.service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss'
})
export class LoginComponent implements OnInit, OnDestroy {
  email = '';
  password = '';
  showPassword = false;
  isMobile = false;
  private subscription: Subscription = new Subscription();

  constructor(
    private router: Router,
    private authService: AuthService,
    private deviceService: DeviceService
  ) {}

  ngOnInit(): void {
    this.subscription.add(
      this.deviceService.isMobile$.subscribe(isMobile => {
        this.isMobile = isMobile;
      })
    );
  }

  ngOnDestroy(): void {
    this.subscription.unsubscribe();
  }

  togglePassword(): void {
    this.showPassword = !this.showPassword;
  }

  navigateToHome(): void {
    this.router.navigate(['/home']);
  }

  login(): void {
    if (!this.email || !this.password) {
      alert('Please enter both email and password.');
      return;
    }

    const email = this.email.trim().toLowerCase();

    if (email === 'asif@gmail.com' && this.password === 'asif') {
      // Frontend-only fixed token for local/dev usage (no backend involved)
      const FIXED_TOKEN = 'frontend-fixed-token-0001';
      
      // Save token to localStorage
      if (typeof window !== 'undefined') {
        localStorage.setItem('jwtToken', FIXED_TOKEN);
        localStorage.setItem('user_email', email);
      }

      // Initialize user state
      this.authService.initializeUserAfterLogin(email);

      // Navigate to the protected area
      this.router.navigate(['/trending-today']);
      return;
    }

    // Invalid credentials
    this.handleLoginError({ status: 400 });
  }

  private handleLoginError(error: any): void {
    console.error('Login failed:', error);
    if (error.status === 400) {
      alert('Invalid email or password.');
    } else if (error.status === 500) {
      alert('Server error. Please try again later.');
    } else {
      alert('An unexpected error occurred. Please try again.');
      console.error('Detailed error:', error);
    }
    this.password = ''; // Clear password field after failure
  }

  signInWithGoogle(): void {
    this.authService.signUpWithGoogle();
  }
}
