import { Component, ElementRef, ViewChild, AfterViewInit, OnDestroy } from '@angular/core';
import { DashboardsidebarComponent } from '../dashboardsidebar/dashboardsidebar.component';
import { DashboardheaderComponent } from '../dashboardheader/dashboardheader.component';
import { DeviceService } from '../../../shared/services/device.service';
import { Router, RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { MobileFooterComponent } from '../../../layouts/mobile-footer/mobile-footer.component';

@Component({
  selector: 'app-keyword-dashboard',
  standalone: true,
  imports: [DashboardsidebarComponent, DashboardheaderComponent, MobileFooterComponent, CommonModule, RouterModule],
  templateUrl: './keyword-dashboard.component.html',
  styleUrl: './keyword-dashboard.component.scss'
})
export class KeywordDashboardComponent implements AfterViewInit, OnDestroy {
  @ViewChild('gaugeCanvas') gaugeCanvas!: ElementRef<HTMLCanvasElement>;
    sidebarCollapsed = false;
  async ngAfterViewInit(): Promise<void> {
    // Don't run Chart.js on the server (SSR) where DOM/canvas isn't available
    if (typeof window === 'undefined') return;
    if (!this.gaugeCanvas || !this.gaugeCanvas.nativeElement) return;
    const ctx = this.gaugeCanvas.nativeElement.getContext?.('2d');
    if (!ctx) return;

    try {
      const { default: Chart } = await import('chart.js/auto');

      new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels: [],
        datasets: [
          {
            data: [59, 41],
            backgroundColor: ['#f1c40f', '#2e2e38'],
            borderWidth: 0,
            cutout: '80%',
            rotation: -90,
            circumference: 180
          } as any
        ]


      },
      options: {
        responsive: true,
        rotation: -90,
        circumference: 180,
        plugins: {
          tooltip: { enabled: false },
          legend: { display: false }
        }
      },
      plugins: [this.textCenterPlugin()]
      });
    } catch (err) {
      console.debug('Chart.js initialization skipped (SSR or unsupported environment):', err);
    }
  }

  textCenterPlugin() {
    return {
      id: 'textCenter',
      beforeDraw: (chart: any) => {
        const { width, height, ctx } = chart;
        ctx.save();

        const centerX = width / 2;
        const centerY = height / 1.4;

        ctx.font = 'bold 30px sans-serif';
        ctx.fillStyle = '#ffffff';
        ctx.textAlign = 'center';
        ctx.fillText('59', centerX, centerY - 20);

        ctx.font = '12px sans-serif';
        ctx.fillStyle = '#aaa';
        ctx.fillText('OVERALL SCORE', centerX, centerY);

        ctx.font = 'bold 14px sans-serif';
        ctx.fillStyle = '#f1c40f';
        ctx.fillText('MEDIUM', centerX, centerY + 20);

        ctx.restore();
      }
    };
  }

  //   navigateTo(path: string) {
  //   this.router.navigate(['/' + path]);
  // }

selectedTab: string = 'overview'; // default tab

navigateTo(tabName: string) {
  this.selectedTab = tabName;
}

  onSearch(term: string | undefined) {
    const q = (term || '').trim();
    if (!q) return;
    console.debug('Keyword search:', q);
    try {
      this.router.navigate(['/keywordDashboard'], { queryParams: { q } });
    } catch (err) {
      console.debug('Router navigation failed for search:', err);
    }
  }

  isMobile = false;
  private deviceSub: any;

  constructor(private router: Router, private deviceService: DeviceService) {
    this.isMobile = this.deviceService.isMobile;
    this.deviceSub = this.deviceService.isMobile$.subscribe(v => this.isMobile = v);
  }

  ngOnDestroy(): void {
    if (this.deviceSub && typeof this.deviceSub.unsubscribe === 'function') this.deviceSub.unsubscribe();
  }



}

