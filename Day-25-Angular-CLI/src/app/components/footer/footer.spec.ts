import { TestBed } from '@angular/core/testing';
import { Footer } from './footer';

describe('Footer', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Footer],
    }).compileComponents();
  });

  it('should create and render Wipro TalentNext attribution', () => {
    const fixture = TestBed.createComponent(Footer);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;

    expect(fixture.componentInstance).toBeTruthy();
    expect(el.textContent).toContain('Wipro TalentNext');
    expect(el.textContent).toContain('Angular Fundamentals');
    expect(el.textContent).toContain('Day 25');
    expect(el.textContent).toContain('Student Management System');
  });
});
