import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GenerateTitleDiscriptionScriptComponent } from './generate-title-discription-script.component';

describe('GenerateTitleDiscriptionScriptComponent', () => {
  let component: GenerateTitleDiscriptionScriptComponent;
  let fixture: ComponentFixture<GenerateTitleDiscriptionScriptComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GenerateTitleDiscriptionScriptComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(GenerateTitleDiscriptionScriptComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
