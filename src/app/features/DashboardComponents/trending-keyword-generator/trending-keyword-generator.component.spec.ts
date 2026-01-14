import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TrendingKeywordGeneratorComponent } from './trending-keyword-generator.component';

describe('TrendingKeywordGeneratorComponent', () => {
  let component: TrendingKeywordGeneratorComponent;
  let fixture: ComponentFixture<TrendingKeywordGeneratorComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TrendingKeywordGeneratorComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TrendingKeywordGeneratorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('opens and closes manage modal with correct category', () => {
    component.openManageModal('search');
    expect(component.manageModalOpen).toBeTrue();
    expect(component.manageCategory).toBe('search');
    // close
    component.closeManageModal();
    expect(component.manageModalOpen).toBeFalse();
    expect(component.manageCategory).toBe('opportunity');
  });

  it('prevents adding duplicate keywords', () => {
    const initialCount = component.keywords.length;
    component.manageCategory = 'opportunity';
    component.newKeywordText = component.keywords.find(k => k.category === 'opportunity')!.term;
    component.addKeyword();
    // count should not increase
    expect(component.keywords.length).toBe(initialCount);
  });

  it('toggleManageModal opens and closes the modal', () => {
    expect(component.manageModalOpen).toBeFalse();
    component.toggleManageModal('opportunity');
    expect(component.manageModalOpen).toBeTrue();
    expect(component.manageCategory).toBe('opportunity');
    component.toggleManageModal();
    expect(component.manageModalOpen).toBeFalse();
  });
});
