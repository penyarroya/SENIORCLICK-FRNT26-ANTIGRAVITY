import { ComponentFixture, TestBed } from '@angular/core/testing';

import { InstitutionsMaintenanceComponent } from './institutions-maintenance.component';

describe('InstitutionsMaintenanceComponent', () => {
  let component: InstitutionsMaintenanceComponent;
  let fixture: ComponentFixture<InstitutionsMaintenanceComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [InstitutionsMaintenanceComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(InstitutionsMaintenanceComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
