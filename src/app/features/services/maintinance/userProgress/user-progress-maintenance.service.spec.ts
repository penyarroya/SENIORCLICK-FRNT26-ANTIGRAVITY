import { TestBed } from '@angular/core/testing';

import { UserProgressMaintenanceService } from './user-progress-maintenance.service';

describe('UserProgressMaintenanceService', () => {
  let service: UserProgressMaintenanceService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(UserProgressMaintenanceService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
