import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ContributionMaintenanceComponent } from './contribution-maintenance.component';

describe('ContributionMaintenanceComponent', () => {
  let component: ContributionMaintenanceComponent;
  let fixture: ComponentFixture<ContributionMaintenanceComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ContributionMaintenanceComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ContributionMaintenanceComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
