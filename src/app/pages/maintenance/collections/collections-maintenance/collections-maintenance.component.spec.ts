import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CollectionsMaintenanceComponent } from './collections-maintenance.component';

describe('CollectionsMaintenanceComponent', () => {
  let component: CollectionsMaintenanceComponent;
  let fixture: ComponentFixture<CollectionsMaintenanceComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CollectionsMaintenanceComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CollectionsMaintenanceComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
