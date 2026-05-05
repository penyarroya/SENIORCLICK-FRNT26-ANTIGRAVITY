import { TestBed } from '@angular/core/testing';

import { LessonDuplicateService } from './lesson-duplicate.service';

describe('LessonDuplicateService', () => {
  let service: LessonDuplicateService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(LessonDuplicateService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
