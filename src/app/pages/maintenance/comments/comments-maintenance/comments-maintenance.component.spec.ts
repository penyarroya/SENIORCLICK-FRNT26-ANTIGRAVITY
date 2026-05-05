import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CommentsMaintenanceComponent } from './comments-maintenance.component';

describe('CommentsMaintenanceComponent', () => {
  let component: CommentsMaintenanceComponent;
  let fixture: ComponentFixture<CommentsMaintenanceComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CommentsMaintenanceComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CommentsMaintenanceComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
