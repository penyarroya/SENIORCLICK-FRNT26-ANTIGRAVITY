import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UserProgressMaintenanceComponent } from './user-progress-maintenance.component';

describe('UserProgressMaintenanceComponent', () => {
  let component: UserProgressMaintenanceComponent;
  let fixture: ComponentFixture<UserProgressMaintenanceComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [UserProgressMaintenanceComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(UserProgressMaintenanceComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
