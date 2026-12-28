import { TestBed } from '@angular/core/testing';
import { App } from './app';

describe('App (Day 26)', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
    }).compileComponents();
  });

  it('should create the root app component and compose all four components', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;

    expect(fixture.componentInstance).toBeTruthy();
    expect(el.querySelector('app-header')).not.toBeNull();
    expect(el.querySelector('app-home')).not.toBeNull();
    expect(el.querySelector('app-student')).not.toBeNull();
    expect(el.querySelector('app-footer')).not.toBeNull();
    expect(el.textContent).toContain('Day 26');
  });
});
