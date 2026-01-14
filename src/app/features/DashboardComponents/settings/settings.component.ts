import { Component, Inject, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SettingsService, UISettings } from '../../../core/services/settings.service';
import { DeviceService } from '../../../shared/services/device.service';
import { DashboardheaderComponent } from '../dashboardheader/dashboardheader.component';
import { ToastService } from '../../../core/services/toast.service';

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [CommonModule, FormsModule, DashboardheaderComponent],
  templateUrl: './settings.component.html',
  styleUrls: ['./settings.component.scss']
})
export class SettingsComponent {
  s: UISettings = { darkMode: false, enableIdeaSuggestions: true, emailNotifications: true };
  isMobile = false;

  constructor(
    private ss: SettingsService,
    private deviceService: DeviceService,
    private toastService: ToastService,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {
    this.ss.getSettings().subscribe(settings => {
      this.s = settings;
      this.applyTheme(settings.darkMode);
    });
    this.isMobile = this.deviceService.isMobile;
    this.deviceService.isMobile$.subscribe(isMobile => this.isMobile = isMobile);
  }

  save() {
    this.ss.update(this.s);
    this.toastService.showSuccess('Settings saved successfully!');
  }

  private applyTheme(darkMode: boolean) {
    if (isPlatformBrowser(this.platformId)) {
      const body = document.body;
      if (darkMode) {
        body.classList.add('dark-theme');
      } else {
        body.classList.remove('dark-theme');
      }
    }
  }

  onDarkModeChange() {
    this.applyTheme(this.s.darkMode);
    this.save();
  }

  onIdeaSuggestionsChange() {
    this.save();
  }

  onEmailNotificationsChange() {
    this.save();
  }
}
