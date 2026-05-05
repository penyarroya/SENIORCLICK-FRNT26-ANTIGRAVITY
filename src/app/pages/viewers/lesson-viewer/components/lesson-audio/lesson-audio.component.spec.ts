import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LessonAudioComponent } from './lesson-audio.component';

describe('LessonAudioComponent', () => {
  let component: LessonAudioComponent;
  let fixture: ComponentFixture<LessonAudioComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LessonAudioComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(LessonAudioComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
