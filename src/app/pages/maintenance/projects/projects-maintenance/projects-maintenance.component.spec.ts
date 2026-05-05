import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProjectsMaintenanceComponent } from './projects-maintenance.component';

describe('ProjectsMaintenanceComponent', () => {
  let component: ProjectsMaintenanceComponent;
  let fixture: ComponentFixture<ProjectsMaintenanceComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProjectsMaintenanceComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ProjectsMaintenanceComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
