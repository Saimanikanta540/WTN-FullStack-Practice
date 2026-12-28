import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DirectivesDemo } from './directives-demo';

describe('DirectivesDemo (Exercises 1, 2 & 3)', () => {
  let fixture: ComponentFixture<DirectivesDemo>;
  let el: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [DirectivesDemo] }).compileComponents();
    fixture = TestBed.createComponent(DirectivesDemo);
    el = fixture.nativeElement as HTMLElement;
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  });

  it('toggles @if/@else and @for/@empty blocks', () => {
    expect(el.querySelector('[data-testid="if-visible-msg"]')).not.toBeNull();
    (el.querySelector('[data-testid="toggle-if-btn"]') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(el.querySelector('[data-testid="if-hidden-msg"]')).not.toBeNull();

    (el.querySelector('[data-testid="toggle-for-btn"]') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(el.querySelector('[data-testid="for-empty-msg"]')).not.toBeNull();
  });

  it('updates @switch department label', async () => {
    const sel = el.querySelector('[data-testid="switch-dept-select"]') as HTMLSelectElement;
    sel.value = 'ECE';
    sel.dispatchEvent(new Event('change'));
    await fixture.whenStable();
    fixture.detectChanges();
    expect(el.querySelector('[data-testid="switch-output"]')?.textContent).toContain('Electronics');

    sel.value = 'Civil';
    sel.dispatchEvent(new Event('change'));
    await fixture.whenStable();
    fixture.detectChanges();
    expect(el.querySelector('[data-testid="switch-output"]')?.textContent).toContain('Other Department');
  });

  it('updates ngClass and ngStyle dynamically', async () => {
    (el.querySelector('[data-testid="ngclass-toggle-btn"]') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(el.querySelector('[data-testid="ngclass-status-badge"]')?.classList.contains('status-inactive')).toBe(true);

    const slider = el.querySelector('[data-testid="ngstyle-slider"]') as HTMLInputElement;
    slider.value = '30';
    slider.dispatchEvent(new Event('input'));
    await fixture.whenStable();
    fixture.detectChanges();
    expect(el.querySelector('[data-testid="ngstyle-color"]')?.textContent?.trim()).toBe('#dc2626');
  });
});
