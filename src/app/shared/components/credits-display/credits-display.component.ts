import { Component, OnInit, OnDestroy, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { UserStateService } from '../../../core/services/user-state.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-credits-display',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './credits-display.component.html',
  styleUrls: ['./credits-display.component.scss']
})
export class CreditsDisplayComponent implements OnInit, OnDestroy {
  @Input() showWarning = true;
  @Input() compact = false; // For mobile/small spaces

  remainingCredits = 0;
  private userSubscription?: Subscription;

  constructor(private userStateService: UserStateService) {}

  ngOnInit(): void {
    // Subscribe to user changes to keep credits in sync
    this.userSubscription = this.userStateService.user$.subscribe(user => {
      this.remainingCredits = user?.credits || 0;
    });
  }

  ngOnDestroy(): void {
    // Unsubscribe to prevent memory leaks
    if (this.userSubscription) {
      this.userSubscription.unsubscribe();
    }
  }
}