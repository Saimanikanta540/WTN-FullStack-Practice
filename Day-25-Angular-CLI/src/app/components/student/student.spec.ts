import { TestBed } from '@angular/core/testing';
import { StudentComponent } from './student';

describe('StudentComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [StudentComponent],
    }).compileComponents();
  });

  it('should create and display the typed fictional student information', () => {
    const fixture = TestBed.createComponent(StudentComponent);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;

    expect(fixture.componentInstance).toBeTruthy();
    expect(el.textContent).toContain('101');
    expect(el.textContent).toContain('Arjun Kumar');
    expect(el.textContent).toContain('CSE');
    expect(el.textContent).toContain('arjun@example.com');
    expect(el.textContent).toContain('92');
  });
});
