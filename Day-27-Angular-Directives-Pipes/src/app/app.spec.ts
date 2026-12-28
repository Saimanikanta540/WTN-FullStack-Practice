import { TestBed } from '@angular/core/testing';
import { App } from './app';

describe('App (Day 27)', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [App] }).compileComponents();
  });

  it('should create and compose all Day-27 components in order', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;

    expect(fixture.componentInstance).toBeTruthy();
    expect(el.querySelector('app-header')).not.toBeNull();
    expect(el.querySelector('app-home')).not.toBeNull();
    expect(el.querySelector('app-student-list')).not.toBeNull();
    expect(el.querySelector('app-directives-demo')).not.toBeNull();
    expect(el.querySelector('app-pipes-demo')).not.toBeNull();
    expect(el.querySelector('app-student')).not.toBeNull();
    expect(el.querySelector('app-footer')).not.toBeNull();
  });
});
