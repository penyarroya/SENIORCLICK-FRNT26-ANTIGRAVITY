import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SubtopicsMaintenanceComponent } from './subtopics-maintenance.component';

describe('SubtopicsMaintenanceComponent', () => {
  let component: SubtopicsMaintenanceComponent;
  let fixture: ComponentFixture<SubtopicsMaintenanceComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SubtopicsMaintenanceComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SubtopicsMaintenanceComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
