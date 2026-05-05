import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LessonToolbarComponent } from './lesson-toolbar.component';

describe('LessonToolbarComponent', () => {
  let component: LessonToolbarComponent;
  let fixture: ComponentFixture<LessonToolbarComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LessonToolbarComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(LessonToolbarComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
