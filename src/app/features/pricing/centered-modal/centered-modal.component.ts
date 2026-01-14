import { Component, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-centered-modal',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './centered-modal.component.html',
  styleUrls: ['./centered-modal.component.scss']
})
export class CenteredModalComponent {
  @Output() close = new EventEmitter<void>();
}
