import { TestBed } from '@angular/core/testing';
import { Header } from './header';

describe('Header', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Header],
    }).compileComponents();
  });

  it('should create and render branding and Day 25 badge', () => {
    const fixture = TestBed.createComponent(Header);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;

    expect(fixture.componentInstance).toBeTruthy();
    expect(el.textContent).toContain('EduManage Angular');
    expect(el.textContent).toContain('Student Management System');
    expect(el.textContent).toContain('Day 25 — Angular Fundamentals');
    expect(el.querySelector('img')?.getAttribute('src')).toBe('edumanage-mark.svg');
  });
});
