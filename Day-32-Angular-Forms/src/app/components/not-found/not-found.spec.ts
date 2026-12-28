import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { NotFound } from './not-found';
import { routes } from '../../app.routes';

describe('NotFound', () => {
  it('renders 404 Page Not Found with navigation buttons', async () => {
    await TestBed.configureTestingModule({
      imports: [NotFound],
      providers: [provideRouter(routes)],
    }).compileComponents();
    const f = TestBed.createComponent(NotFound);
    f.detectChanges();
    expect(f.nativeElement.textContent).toContain('404');
    expect(f.nativeElement.querySelector('[data-testid="not-found-home"]')).not.toBeNull();
    expect(f.nativeElement.querySelector('[data-testid="not-found-students"]')).not.toBeNull();
  });
});
