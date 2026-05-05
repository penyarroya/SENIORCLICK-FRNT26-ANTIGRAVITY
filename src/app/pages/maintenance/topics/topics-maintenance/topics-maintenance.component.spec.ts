import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TopicsMaintenanceComponent } from './topics-maintenance.component';

describe('TopicsMaintenanceComponent', () => {
  let component: TopicsMaintenanceComponent;
  let fixture: ComponentFixture<TopicsMaintenanceComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TopicsMaintenanceComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TopicsMaintenanceComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
