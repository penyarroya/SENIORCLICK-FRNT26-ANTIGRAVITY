import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ResourcesViewerComponent } from './resources-viewer.component';

describe('ResourcesViewerComponent', () => {
  let component: ResourcesViewerComponent;
  let fixture: ComponentFixture<ResourcesViewerComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ResourcesViewerComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ResourcesViewerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
