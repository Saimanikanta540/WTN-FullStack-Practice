import { TestBed } from '@angular/core/testing';
import { Home } from './home';

describe('Home', () => {
  it('renders Day 28 component communication overview', async () => {
    await TestBed.configureTestingModule({ imports: [Home] }).compileComponents();
    const f = TestBed.createComponent(Home);
    f.detectChanges();
    expect(f.nativeElement.textContent).toContain('Component Communication');
  });
});
