import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RelatedkeywordsComponent } from './relatedkeywords.component';

describe('RelatedkeywordsComponent', () => {
  let component: RelatedkeywordsComponent;
  let fixture: ComponentFixture<RelatedkeywordsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RelatedkeywordsComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(RelatedkeywordsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
