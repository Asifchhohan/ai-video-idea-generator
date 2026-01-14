import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OutliersComponent } from './outliers.component';

describe('OutliersComponent', () => {
  let component: OutliersComponent;
  let fixture: ComponentFixture<OutliersComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [OutliersComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(OutliersComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
