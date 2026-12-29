import { Component, OnInit, inject, signal } from '@angular/core';
import {
  NavigationEnd,
  Router,
  RouterLink,
  RouterLinkActive,
  RouterOutlet,
} from '@angular/router';
import { BreakpointObserver } from '@angular/cdk/layout';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { filter } from 'rxjs';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatListModule } from '@angular/material/list';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { StudentService } from './services/student';
import { registerEduManageIcons } from './utils/material-icons';

interface NavItem {
  label: string;
  route: string;
  icon: string;
  exact?: boolean;
  testId: string;
}

@Component({
  selector: 'app-root',
  imports: [
    RouterOutlet,
    RouterLink,
    RouterLinkActive,
    MatToolbarModule,
    MatSidenavModule,
    MatListModule,
    MatButtonModule,
    MatIconModule,
  ],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App implements OnInit {
  private readonly breakpointObserver = inject(BreakpointObserver);
  private readonly router = inject(Router);
  private readonly studentService = inject(StudentService);

  readonly navItems: readonly NavItem[] = [
    { label: 'Dashboard', route: '/dashboard', icon: 'dashboard', testId: 'nav-dashboard' },
    { label: 'Students', route: '/students', icon: 'people', testId: 'nav-students' },
    { label: 'Register Student', route: '/forms/reactive', icon: 'person_add', testId: 'nav-register' },
    { label: 'Template-Driven Form', route: '/forms/template-driven', icon: 'description', testId: 'nav-td-form' },
    { label: 'Reactive Form', route: '/forms/reactive', icon: 'bolt', testId: 'nav-rf-form' },
    { label: 'Forms Comparison', route: '/forms/comparison', icon: 'compare', testId: 'nav-comparison' },
    { label: 'Learning Archive', route: '/learning', icon: 'school', testId: 'nav-learning' },
  ];

  readonly isMobile = signal(false);
  readonly sidenavOpened = signal(true);
  readonly currentTitle = signal('Dashboard');
  readonly backendStatus = signal<'checking' | 'connected' | 'offline'>('checking');

  constructor() {
    registerEduManageIcons();

    this.breakpointObserver
      .observe(['(max-width: 960px)'])
      .pipe(takeUntilDestroyed())
      .subscribe((result) => {
        const mobile = result.matches;
        this.isMobile.set(mobile);
        this.sidenavOpened.set(!mobile);
      });

    this.router.events
      .pipe(
        filter((e): e is NavigationEnd => e instanceof NavigationEnd),
        takeUntilDestroyed(),
      )
      .subscribe((event) => {
        this.currentTitle.set(this.resolveTitle(event.urlAfterRedirects));
        if (this.isMobile()) {
          this.sidenavOpened.set(false);
        }
      });
  }

  ngOnInit(): void {
    this.checkBackendStatus();
  }

  checkBackendStatus(): void {
    this.backendStatus.set('checking');
    this.studentService.getStudents().subscribe({
      next: () => this.backendStatus.set('connected'),
      error: () => this.backendStatus.set('offline'),
    });
  }

  toggleSidebar(): void {
    this.sidenavOpened.update((open) => !open);
  }

  closeOnMobile(): void {
    if (this.isMobile()) {
      this.sidenavOpened.set(false);
    }
  }

  private resolveTitle(url: string): string {
    if (url.startsWith('/dashboard') || url.startsWith('/home')) return 'Dashboard';
    if (url.includes('/edit')) return 'Edit Student';
    if (/^\/students\/\d+/.test(url)) return 'Student Details';
    if (url.startsWith('/students')) return 'Students';
    if (url.startsWith('/forms/template-driven')) return 'Template-Driven Form';
    if (url.startsWith('/forms/reactive')) return 'Reactive Form';
    if (url.startsWith('/forms/comparison')) return 'Forms Comparison';
    if (url.startsWith('/learning')) return 'Learning Archive';
    return 'EduManage';
  }
}
