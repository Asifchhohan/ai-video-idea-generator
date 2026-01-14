import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-processing-bar',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './processing-bar.component.html',
  styleUrls: ['./processing-bar.component.scss']
})
export class ProcessingBarComponent {
  @Input() isProcessing = false;
  @Input() message = 'Processing...';
}