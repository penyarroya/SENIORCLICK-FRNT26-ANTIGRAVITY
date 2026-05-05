import { TestBed } from '@angular/core/testing';

import { LessonAIService } from './lesson-ai.service';

describe('LessonAIService', () => {
  let service: LessonAIService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(LessonAIService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
