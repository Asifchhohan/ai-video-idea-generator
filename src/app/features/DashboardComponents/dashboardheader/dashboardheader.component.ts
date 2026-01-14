import { Component, OnInit, HostListener, OnDestroy, Input } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { CommonModule } from '@angular/common';
import { DashboardsidebarComponent } from '../dashboardsidebar/dashboardsidebar.component';
import { UserStateService } from '../../../core/services/user-state.service';
import { DeviceService } from '../../../shared/services/device.service';
import { MobileMenuService } from '../dashboardsidebar/sidebar.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-dashboardheader',
  standalone: true,
  imports: [CommonModule, DashboardsidebarComponent],
  templateUrl: './dashboardheader.component.html',
  styleUrls: ['./dashboardheader.component.scss']
})
export class DashboardheaderComponent implements OnInit {
  isLoggedIn = false;
  userEmail: string | null = null;
  showMenu = false;
  credits = 0;
  isMobile = false;
  mobileMenuOpen = false;
  private deviceSub?: Subscription;
  @Input() showFullHeader = false;
  constructor(private authService: AuthService, private router: Router, private userState: UserStateService, private deviceService: DeviceService, public mobileMenuService: MobileMenuService) {}

  ngOnInit(): void {
    this.refreshAuthState();
    // listen for storage changes in case login happens in another tab
    if (typeof window !== 'undefined' && 'addEventListener' in window) {
      window.addEventListener('storage', (e: StorageEvent) => {
        if (e.key === 'jwtToken' || e.key === 'user_email') {
          this.refreshAuthState();
        }
      });
    }

    this.userState.user$.subscribe(user => {
      this.credits = user?.credits || 0;
      this.userEmail = user?.email || null;
    });

    // device detection
    this.isMobile = this.deviceService.isMobile;
    this.deviceSub = this.deviceService.isMobile$.subscribe(v => this.isMobile = v);
  }

  private refreshAuthState(): void {
    // Always check localStorage directly for the latest token state
    let token = null;
    if (typeof window !== 'undefined') {
      token = localStorage.getItem('jwtToken');
    }
    this.isLoggedIn = !!token; // true if token exists
    this.userEmail = this.authService.userInfo?.email || (typeof window !== 'undefined' ? localStorage.getItem('user_email') : null);
  }

  toggleMenu(): void {
    this.showMenu = !this.showMenu;
  }


  goToLogin(): void {
    this.router.navigate(['/login']);
  }

  goToProfile(): void {
    this.showMenu = false;
    this.router.navigate(['/profile']);
  }

  goToSettings(): void {
    this.showMenu = false;
    this.router.navigate(['/settings']);
  }

  logout(): void {
    this.showMenu = false;
    this.router.navigate(['/logout']);
  }

  goToAccount(): void {
    this.showMenu = false;
    this.router.navigate(['/account']);
  }

  // close menu when clicking outside
  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    const target = event.target as HTMLElement;
    if (!target.closest('.user-area') && this.showMenu) {
      this.showMenu = false;
    }
  }
goToTrending() {
  this.router.navigate(['/trending-today']);
}


  ngOnDestroy(): void {
    this.deviceSub?.unsubscribe();
  }
}
