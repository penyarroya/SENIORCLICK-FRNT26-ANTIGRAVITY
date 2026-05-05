import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LessonContributionsComponent } from './lesson-contributions.component';

describe('LessonContributionsComponent', () => {
  let component: LessonContributionsComponent;
  let fixture: ComponentFixture<LessonContributionsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LessonContributionsComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(LessonContributionsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
