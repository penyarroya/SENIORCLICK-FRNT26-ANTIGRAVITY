import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UsersMaintenanceComponent } from './users-maintenance.component';

describe('UsersMaintenanceComponent', () => {
  let component: UsersMaintenanceComponent;
  let fixture: ComponentFixture<UsersMaintenanceComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [UsersMaintenanceComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(UsersMaintenanceComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
