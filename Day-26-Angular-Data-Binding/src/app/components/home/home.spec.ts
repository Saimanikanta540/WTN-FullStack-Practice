import { TestBed } from '@angular/core/testing';
import { Home } from './home';

describe('Home', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Home],
    }).compileComponents();
  });

  it('should render data binding overview chips', () => {
    const fixture = TestBed.createComponent(Home);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;

    expect(el.textContent).toContain('Interpolation');
    expect(el.textContent).toContain('Property Binding');
    expect(el.textContent).toContain('Event Binding');
    expect(el.textContent).toContain('Two-Way Binding');
  });
});
