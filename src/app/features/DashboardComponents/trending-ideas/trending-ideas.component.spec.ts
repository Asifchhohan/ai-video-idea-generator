import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TrendingIdeasComponent } from './trending-ideas.component';

describe('TrendingIdeasComponent', () => {
  let component: TrendingIdeasComponent;
  let fixture: ComponentFixture<TrendingIdeasComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TrendingIdeasComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TrendingIdeasComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
