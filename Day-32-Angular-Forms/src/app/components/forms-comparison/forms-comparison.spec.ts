import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { FormsComparison } from './forms-comparison';
import { routes } from '../../app.routes';

describe('FormsComparison', () => {
  it('renders comparison table and links to both form approaches', async () => {
    await TestBed.configureTestingModule({
      imports: [FormsComparison],
      providers: [provideRouter(routes)],
    }).compileComponents();
    const f = TestBed.createComponent(FormsComparison);
    f.detectChanges();
    expect(f.nativeElement.textContent).toContain('FormsModule');
    expect(f.nativeElement.textContent).toContain('ReactiveFormsModule');
  });
});
