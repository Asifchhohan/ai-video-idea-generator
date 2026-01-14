import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { DashboardsidebarComponent } from './features/DashboardComponents/dashboardsidebar/dashboardsidebar.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, DashboardsidebarComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss'
})
export class AppComponent {
  title = 'ai-video-idea-generator';
}
