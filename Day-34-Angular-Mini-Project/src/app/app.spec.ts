import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { App } from './app';
import { routes } from './app.routes';
import { provideEduManageIcons } from './utils/material-icons';

describe('App Shell (MatToolbar & MatSidenav)', () => {
  it('renders MatToolbar, MatSidenav, navigation links, and checks backend status', () => {
    TestBed.configureTestingModule({
      imports: [App],
      providers: [
        provideRouter(routes),
        provideHttpClient(),
        provideHttpClientTesting(),
        provideEduManageIcons(),
      ],
    });
    const httpMock = TestBed.inject(HttpTestingController);
    const fixture = TestBed.createComponent(App);
    const el = fixture.nativeElement as HTMLElement;
    fixture.detectChanges();

    httpMock.expectOne('/api/students').flush([]);
    fixture.detectChanges();

    expect(el.querySelector('[data-testid="mat-toolbar"]')).not.toBeNull();
    expect(el.querySelector('[data-testid="mat-sidenav"]')).not.toBeNull();
    expect(el.querySelector('[data-testid="nav-dashboard"]')).not.toBeNull();
    expect(el.querySelector('[data-testid="nav-students"]')).not.toBeNull();
    expect(el.querySelector('[data-testid="toolbar-backend-status"]')?.textContent).toContain('API Connected');

    const prev = fixture.componentInstance.sidenavOpened();
    (el.querySelector('[data-testid="btn-toggle-sidebar"]') as HTMLButtonElement).click();
    expect(fixture.componentInstance.sidenavOpened()).toBe(!prev);

    httpMock.verify();
  });
});
