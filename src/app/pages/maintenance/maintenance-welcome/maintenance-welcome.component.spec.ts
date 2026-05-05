import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MaintenanceWelcomeComponent } from './maintenance-welcome.component';

describe('MaintenanceWelcomeComponent', () => {
  let component: MaintenanceWelcomeComponent;
  let fixture: ComponentFixture<MaintenanceWelcomeComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MaintenanceWelcomeComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MaintenanceWelcomeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
