import { TestBed } from '@angular/core/testing';
import { App } from './app';
import { StudentService } from './services/student';

describe('App (Day 30)', () => {
  it('composes Header, Home, StudentSummary, StudentManagement, DiDemo, StudentComponent, Archive, and Footer', async () => {
    await TestBed.configureTestingModule({ imports: [App] }).compileComponents();
    const service = TestBed.inject(StudentService);
    service.resetStudents();

    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;

    expect(el.querySelector('app-header')).not.toBeNull();
    expect(el.querySelector('app-home')).not.toBeNull();
    expect(el.querySelector('app-student-summary')).not.toBeNull();
    expect(el.querySelector('app-student-management')).not.toBeNull();
    expect(el.querySelector('app-di-demo')).not.toBeNull();
    expect(el.querySelector('app-student')).not.toBeNull();
    expect(el.querySelector('app-parent')).not.toBeNull();
    expect(el.querySelector('app-student-list')).not.toBeNull();
    expect(el.querySelector('app-directives-demo')).not.toBeNull();
    expect(el.querySelector('app-pipes-demo')).not.toBeNull();
    expect(el.querySelector('app-footer')).not.toBeNull();
    // Day 29 lifecycle dashboard is closed by default to avoid background timers
    expect(el.querySelector('app-lifecycle-dashboard')).toBeNull();

    fixture.destroy();
  });
});
