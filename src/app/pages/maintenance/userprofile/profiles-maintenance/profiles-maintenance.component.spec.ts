import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProfilesMaintenanceComponent } from './profiles-maintenance.component';

describe('ProfilesMaintenanceComponent', () => {
  let component: ProfilesMaintenanceComponent;
  let fixture: ComponentFixture<ProfilesMaintenanceComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProfilesMaintenanceComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ProfilesMaintenanceComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
