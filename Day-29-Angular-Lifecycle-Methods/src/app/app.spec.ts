import { TestBed } from '@angular/core/testing';
import { App } from './app';

describe('App (Day 29)', () => {
  it('composes Header, Home, LifecycleDashboard, previous demos, and Footer', async () => {
    await TestBed.configureTestingModule({ imports: [App] }).compileComponents();
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;

    expect(el.querySelector('app-header')).not.toBeNull();
    expect(el.querySelector('app-home')).not.toBeNull();
    expect(el.querySelector('app-lifecycle-dashboard')).not.toBeNull();
    expect(el.querySelector('app-lifecycle-demo')).not.toBeNull();
    expect(el.querySelector('app-lifecycle-student-list')).not.toBeNull();
    expect(el.querySelector('app-parent')).not.toBeNull();
    expect(el.querySelector('app-footer')).not.toBeNull();

    fixture.destroy();
  });
});
