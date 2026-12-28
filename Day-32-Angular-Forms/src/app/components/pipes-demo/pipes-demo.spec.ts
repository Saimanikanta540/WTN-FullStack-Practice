import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PipesDemo } from './pipes-demo';

describe('PipesDemo (Exercise 4)', () => {
  let fixture: ComponentFixture<PipesDemo>;
  let el: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [PipesDemo] }).compileComponents();
    fixture = TestBed.createComponent(PipesDemo);
    el = fixture.nativeElement as HTMLElement;
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  });

  it('formats all five mandatory pipes and chained slice pipe', () => {
    expect(el.querySelector('[data-testid="pipe-out-upper"]')?.textContent?.trim()).toBe('ARJUN KUMAR');
    expect(el.querySelector('[data-testid="pipe-out-lower"]')?.textContent?.trim()).toBe('arjun kumar');
    expect(el.querySelector('[data-testid="pipe-out-date"]')?.textContent?.trim()).toContain('Jul 2025');
    expect(el.querySelector('[data-testid="pipe-out-currency"]')?.textContent?.trim()).toContain('45,000.00');
    expect(el.querySelector('[data-testid="pipe-out-decimal"]')?.textContent?.trim()).toBe('86.40');
    expect(el.querySelector('[data-testid="pipe-out-chain"]')?.textContent?.trim()).toBe('ARJUN KUMA');
  });

  it('updates formatted outputs interactively via ngModel', async () => {
    const nameInput = el.querySelector('[data-testid="pipe-input-name"]') as HTMLInputElement;
    nameInput.value = 'Priya Sharma';
    nameInput.dispatchEvent(new Event('input'));
    await fixture.whenStable();
    fixture.detectChanges();
    expect(el.querySelector('[data-testid="pipe-out-upper"]')?.textContent?.trim()).toBe('PRIYA SHARMA');
    expect(el.querySelector('[data-testid="pipe-out-lower"]')?.textContent?.trim()).toBe('priya sharma');
  });
});
