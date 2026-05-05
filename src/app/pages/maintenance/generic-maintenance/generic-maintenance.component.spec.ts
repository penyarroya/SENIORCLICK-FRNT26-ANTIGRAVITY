import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GenericMaintenanceComponent } from './generic-maintenance.component';

describe('GenericMaintenanceComponent', () => {
  let component: GenericMaintenanceComponent;
  let fixture: ComponentFixture<GenericMaintenanceComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GenericMaintenanceComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(GenericMaintenanceComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
