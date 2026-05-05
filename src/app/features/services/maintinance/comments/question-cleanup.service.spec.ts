import { TestBed } from '@angular/core/testing';

import { QuestionCleanupService } from './question-cleanup.service';

describe('QuestionCleanupService', () => {
  let service: QuestionCleanupService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(QuestionCleanupService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
