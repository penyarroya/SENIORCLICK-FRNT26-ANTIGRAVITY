import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PreferencesMaintenanceComponent } from './preferences-maintenance.component';

describe('PreferencesMaintenanceComponent', () => {
  let component: PreferencesMaintenanceComponent;
  let fixture: ComponentFixture<PreferencesMaintenanceComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PreferencesMaintenanceComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PreferencesMaintenanceComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
