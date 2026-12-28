import { TestBed } from '@angular/core/testing';
import { App } from './app';

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
    }).compileComponents();
  });

  it('should create the root app component', () => {
    const fixture = TestBed.createComponent(App);
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should render Header, Home, Student, and Footer in order', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;

    expect(compiled.querySelector('app-header')).not.toBeNull();
    expect(compiled.querySelector('app-home')).not.toBeNull();
    expect(compiled.querySelector('app-student')).not.toBeNull();
    expect(compiled.querySelector('app-footer')).not.toBeNull();
    expect(compiled.textContent).toContain('EduManage Angular');
    expect(compiled.textContent).toContain('Welcome to EduManage');
    expect(compiled.textContent).toContain('Arjun Kumar');
    expect(compiled.textContent).toContain('Wipro TalentNext');
  });
});
