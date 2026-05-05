import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EnrollmentsMaintenanceComponent } from './enrollments-maintenance.component';

describe('EnrollmentsMaintenanceComponent', () => {
  let component: EnrollmentsMaintenanceComponent;
  let fixture: ComponentFixture<EnrollmentsMaintenanceComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EnrollmentsMaintenanceComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(EnrollmentsMaintenanceComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
