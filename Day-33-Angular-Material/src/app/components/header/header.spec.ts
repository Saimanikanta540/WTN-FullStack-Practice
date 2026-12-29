import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Header } from './header';
import { routes } from '../../app.routes';

describe('Header', () => {
  it('renders Day 32 navigation links using RouterLink', async () => {
    await TestBed.configureTestingModule({
      imports: [Header],
      providers: [provideRouter(routes)],
    }).compileComponents();
    const f = TestBed.createComponent(Header);
    f.detectChanges();
    expect(f.nativeElement.querySelector('[data-testid="nav-home"]')).not.toBeNull();
    expect(f.nativeElement.querySelector('[data-testid="nav-students"]')).not.toBeNull();
    expect(f.nativeElement.querySelector('[data-testid="nav-add-student"]')).not.toBeNull();
    expect(f.nativeElement.querySelector('[data-testid="nav-forms"]')).not.toBeNull();
    expect(f.nativeElement.querySelector('[data-testid="nav-learning"]')).not.toBeNull();
  });
});
