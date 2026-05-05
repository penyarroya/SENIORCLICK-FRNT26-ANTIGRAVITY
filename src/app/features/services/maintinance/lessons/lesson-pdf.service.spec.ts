import { TestBed } from '@angular/core/testing';

import { LessonPDFService } from './lesson-pdf.service';

describe('LessonPDFService', () => {
  let service: LessonPDFService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(LessonPDFService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
