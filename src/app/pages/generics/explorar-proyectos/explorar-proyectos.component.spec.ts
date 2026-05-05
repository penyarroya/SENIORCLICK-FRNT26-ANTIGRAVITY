import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ExplorarProyectosComponent } from './explorar-proyectos.component';

describe('ExplorarProyectosComponent', () => {
  let component: ExplorarProyectosComponent;
  let fixture: ComponentFixture<ExplorarProyectosComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ExplorarProyectosComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ExplorarProyectosComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
