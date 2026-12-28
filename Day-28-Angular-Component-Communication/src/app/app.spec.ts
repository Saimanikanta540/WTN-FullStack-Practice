import { TestBed } from '@angular/core/testing';
import { App } from './app';

describe('App (Day 28)', () => {
  it('composes Header, Home, Parent, previous demos, and Footer', async () => {
    await TestBed.configureTestingModule({ imports: [App] }).compileComponents();
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;

    expect(el.querySelector('app-header')).not.toBeNull();
    expect(el.querySelector('app-home')).not.toBeNull();
    expect(el.querySelector('app-parent')).not.toBeNull();
    expect(el.querySelector('app-child')).not.toBeNull();
    expect(el.querySelectorAll('app-student-card').length).toBe(5);
    expect(el.querySelector('app-footer')).not.toBeNull();
  });
});
