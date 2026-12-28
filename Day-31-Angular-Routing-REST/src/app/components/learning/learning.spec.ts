import { TestBed } from '@angular/core/testing';
import { Learning } from './learning';

describe('Learning', () => {
  it('renders isolated learning archive demos with lifecycle dashboard closed initially', async () => {
    await TestBed.configureTestingModule({ imports: [Learning] }).compileComponents();
    const f = TestBed.createComponent(Learning);
    f.detectChanges();
    expect(f.nativeElement.querySelector('[data-testid="learning-page"]')).not.toBeNull();
    expect(f.nativeElement.querySelector('app-lifecycle-dashboard')).toBeNull();
  });
});
