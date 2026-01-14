import { ComponentFixture, TestBed } from '@angular/core/testing';

import { VideooptimizeComponent } from './videooptimize.component';

describe('VideooptimizeComponent', () => {
  let component: VideooptimizeComponent;
  let fixture: ComponentFixture<VideooptimizeComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [VideooptimizeComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(VideooptimizeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
