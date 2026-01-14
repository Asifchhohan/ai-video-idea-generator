import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { DeviceService } from '../../shared/services/device.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-mobile-footer',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './mobile-footer.component.html',
  styleUrls: ['./mobile-footer.component.scss']
})
export class MobileFooterComponent implements OnInit, OnDestroy {
  isMobile = false;
  private sub?: Subscription;

  constructor(private deviceService: DeviceService) {}

  ngOnInit(): void {
    this.isMobile = this.deviceService.isMobile;
    this.sub = this.deviceService.isMobile$.subscribe(v => this.isMobile = v);
  }

  ngOnDestroy(): void {
    this.sub?.unsubscribe();
  }
}
