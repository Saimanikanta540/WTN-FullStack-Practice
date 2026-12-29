import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { StudentService, FriendlyApiError } from '../../services/student';

@Component({
  selector: 'app-home',
  imports: [RouterLink],
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class Home implements OnInit {
  private readonly studentService = inject(StudentService);

  readonly connectivity = signal<'checking' | 'connected' | 'offline'>('checking');
  readonly studentCount = signal<number | null>(null);
  readonly errorMessage = signal('');

  ngOnInit(): void {
    this.checkBackend();
  }

  checkBackend(): void {
    this.connectivity.set('checking');
    this.errorMessage.set('');
    this.studentService.getStudents().subscribe({
      next: (students) => {
        this.studentCount.set(students.length);
        this.connectivity.set('connected');
      },
      error: (err: FriendlyApiError) => {
        this.studentCount.set(null);
        this.connectivity.set('offline');
        this.errorMessage.set(err.message);
      },
    });
  }
}
