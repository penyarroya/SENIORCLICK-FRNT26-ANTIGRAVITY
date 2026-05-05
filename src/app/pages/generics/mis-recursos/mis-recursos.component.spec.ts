import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MisRecursosComponent } from './mis-recursos.component';

describe('MisRecursosComponent', () => {
  let component: MisRecursosComponent;
  let fixture: ComponentFixture<MisRecursosComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MisRecursosComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MisRecursosComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
