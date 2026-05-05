import { TestBed } from '@angular/core/testing';

import { MenuMaintenanceService } from './menu-maintenance.service';

describe('MenuMaintenanceService', () => {
  let service: MenuMaintenanceService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(MenuMaintenanceService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
