import { TestBed } from '@angular/core/testing';
import { Home } from './home';

describe('Home', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Home],
    }).compileComponents();
  });

  it('should create and render welcome overview and four component cards', () => {
    const fixture = TestBed.createComponent(Home);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;

    expect(fixture.componentInstance).toBeTruthy();
    expect(el.textContent).toContain('Welcome to EduManage');
    expect(el.textContent).toContain('Angular 21');
    expect(el.querySelectorAll('.overview-card').length).toBe(4);
  });
});
