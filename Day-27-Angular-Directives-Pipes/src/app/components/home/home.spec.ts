import { TestBed } from '@angular/core/testing';
import { Home } from './home';

describe('Home', () => {
  it('renders Day 27 directives and pipes overview', async () => {
    await TestBed.configureTestingModule({ imports: [Home] }).compileComponents();
    const f = TestBed.createComponent(Home);
    f.detectChanges();
    expect(f.nativeElement.textContent).toContain('Directives and Pipes');
  });
});
