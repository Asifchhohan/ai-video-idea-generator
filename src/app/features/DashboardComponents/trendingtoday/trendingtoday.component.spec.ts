import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TrendingtodayComponent } from './trendingtoday.component';

describe('TrendingtodayComponent', () => {
  let component: TrendingtodayComponent;
  let fixture: ComponentFixture<TrendingtodayComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TrendingtodayComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TrendingtodayComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
