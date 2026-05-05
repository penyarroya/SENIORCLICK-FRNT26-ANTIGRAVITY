import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ResourcesMaintenanceComponent } from './resources-maintenance.component';

describe('ResourcesMaintenanceComponent', () => {
  let component: ResourcesMaintenanceComponent;
  let fixture: ComponentFixture<ResourcesMaintenanceComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ResourcesMaintenanceComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ResourcesMaintenanceComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
