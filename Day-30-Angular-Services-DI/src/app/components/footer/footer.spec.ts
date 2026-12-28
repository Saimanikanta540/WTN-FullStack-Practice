import { TestBed } from '@angular/core/testing';
import { Footer } from './footer';

describe('Footer', () => {
  it('renders Day 30 attribution', async () => {
    await TestBed.configureTestingModule({ imports: [Footer] }).compileComponents();
    const f = TestBed.createComponent(Footer);
    f.detectChanges();
    expect(f.nativeElement.textContent).toContain('Day 30');
    expect(f.nativeElement.textContent).toContain('Services');
  });
});
