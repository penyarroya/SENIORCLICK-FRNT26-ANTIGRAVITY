import { TestBed } from '@angular/core/testing';

import { QuestionValidatorService } from './question-validator.service';

describe('QuestionValidatorService', () => {
  let service: QuestionValidatorService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(QuestionValidatorService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
