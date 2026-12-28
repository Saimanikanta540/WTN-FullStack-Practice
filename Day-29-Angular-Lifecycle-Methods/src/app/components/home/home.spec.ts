import { TestBed } from '@angular/core/testing';
import { Home } from './home';

describe('Home', () => {
  it('renders Day 29 lifecycle overview', async () => {
    await TestBed.configureTestingModule({ imports: [Home] }).compileComponents();
    const f = TestBed.createComponent(Home);
    f.detectChanges();
    expect(f.nativeElement.textContent).toContain('Lifecycle Methods');
    expect(f.nativeElement.textContent).toContain('ngOnChanges');
  });
});
