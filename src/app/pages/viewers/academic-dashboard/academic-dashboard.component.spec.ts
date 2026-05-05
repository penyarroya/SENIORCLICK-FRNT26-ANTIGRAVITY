import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AcademicDashboardComponent } from './academic-dashboard.component';

describe('AcademicDashboardComponent', () => {
  let component: AcademicDashboardComponent;
  let fixture: ComponentFixture<AcademicDashboardComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AcademicDashboardComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AcademicDashboardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
