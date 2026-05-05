import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PermissionMaintenanceComponent } from './permission-maintenance.component';

describe('PermissionMaintenanceComponent', () => {
  let component: PermissionMaintenanceComponent;
  let fixture: ComponentFixture<PermissionMaintenanceComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PermissionMaintenanceComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PermissionMaintenanceComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
