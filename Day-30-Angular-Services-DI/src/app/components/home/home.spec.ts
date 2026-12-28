import { TestBed } from '@angular/core/testing';
import { Home } from './home';

describe('Home', () => {
  it('renders Day 30 services and DI overview', async () => {
    await TestBed.configureTestingModule({ imports: [Home] }).compileComponents();
    const f = TestBed.createComponent(Home);
    f.detectChanges();
    expect(f.nativeElement.textContent).toContain('Dependency Injection');
    expect(f.nativeElement.textContent).toContain('StudentService');
  });
});
