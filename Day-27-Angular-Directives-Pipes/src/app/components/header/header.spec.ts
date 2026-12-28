import { TestBed } from '@angular/core/testing';
import { Header } from './header';

describe('Header', () => {
  it('renders Day 27 branding', async () => {
    await TestBed.configureTestingModule({ imports: [Header] }).compileComponents();
    const f = TestBed.createComponent(Header);
    f.detectChanges();
    expect(f.nativeElement.textContent).toContain('Day 27');
  });
});
