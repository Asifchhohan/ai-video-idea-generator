import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MatchingtermsComponent } from './matchingterms.component';

describe('MatchingtermsComponent', () => {
  let component: MatchingtermsComponent;
  let fixture: ComponentFixture<MatchingtermsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MatchingtermsComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MatchingtermsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
