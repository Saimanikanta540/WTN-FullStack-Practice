import {
  Component,
  OnInit,
  ViewChild,
  computed,
  inject,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import {
  StudentDto,
  getDepartmentLabel,
  getPassStatus,
} from '../../models/student-api.model';
import { calculateStudentGrade, getMarksBarColor } from '../../models/student.model';
import { FriendlyApiError, StudentService } from '../../services/student';
import { DeleteStudentDialog } from '../delete-student-dialog/delete-student-dialog';

interface FilterCriteria {
  search: string;
  department: string;
  result: 'ALL' | 'PASS' | 'FAIL';
}

const GRADE_RANK: Record<string, number> = {
  'A+': 6,
  A: 5,
  B: 4,
  C: 3,
  D: 2,
  F: 1,
};

@Component({
  selector: 'app-student-management',
  imports: [
    CommonModule,
    FormsModule,
    RouterLink,
    MatTableModule,
    MatPaginatorModule,
    MatSortModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
    MatCardModule,
    MatDialogModule,
    MatSnackBarModule,
    MatProgressSpinnerModule,
  ],
  templateUrl: './student-management.html',
  styleUrl: './student-management.css',
})
export class StudentManagement implements OnInit {
  private readonly studentService = inject(StudentService);
  private readonly dialog = inject(MatDialog);
  private readonly snackBar = inject(MatSnackBar);

  readonly displayedColumns: readonly string[] = [
    'studentId',
    'studentName',
    'department',
    'email',
    'marks',
    'grade',
    'result',
    'actions',
  ];

  readonly dataSource = new MatTableDataSource<StudentDto>([]);

  readonly students = signal<StudentDto[]>([]);
  readonly loading = signal(true);
  readonly deletingId = signal<number | null>(null);
  readonly errorMessage = signal('');

  readonly searchQuery = signal('');
  readonly departmentFilter = signal('ALL');
  readonly resultFilter = signal<'ALL' | 'PASS' | 'FAIL'>('ALL');
  readonly filteredCount = signal(0);

  private _paginator?: MatPaginator;
  private _sort?: MatSort;

  @ViewChild(MatPaginator)
  set paginator(instance: MatPaginator | undefined) {
    this._paginator = instance;
    if (instance) {
      this.dataSource.paginator = instance;
    }
  }

  @ViewChild(MatSort)
  set sort(instance: MatSort | undefined) {
    this._sort = instance;
    if (instance) {
      this.dataSource.sort = instance;
    }
  }

  readonly departmentOptions = computed<string[]>(() => {
    const set = new Set<string>();
    for (const s of this.students()) {
      set.add(getDepartmentLabel(s));
    }
    return [...set].sort();
  });

  readonly totalStudents = computed(() => this.students().length);

  constructor() {
    this.dataSource.sortingDataAccessor = (item: StudentDto, property: string): string | number => {
      switch (property) {
        case 'studentId':
          return item.studentId;
        case 'studentName':
          return item.studentName.toLowerCase();
        case 'department':
          return getDepartmentLabel(item).toLowerCase();
        case 'email':
          return item.email.toLowerCase();
        case 'marks':
          return item.marks;
        case 'grade':
          return GRADE_RANK[calculateStudentGrade(item.marks)] ?? 0;
        case 'result':
          return item.marks >= 40 ? 1 : 0;
        default:
          return '';
      }
    };

    this.dataSource.filterPredicate = (item: StudentDto, rawFilter: string): boolean => {
      const criteria = JSON.parse(rawFilter) as FilterCriteria;
      if (criteria.department !== 'ALL' && getDepartmentLabel(item) !== criteria.department) {
        return false;
      }
      if (criteria.result !== 'ALL' && getPassStatus(item.marks) !== criteria.result) {
        return false;
      }
      const q = criteria.search.trim().toLowerCase();
      if (q) {
        return (
          item.studentName.toLowerCase().includes(q) ||
          String(item.studentId).includes(q) ||
          item.email.toLowerCase().includes(q)
        );
      }
      return true;
    };
  }

  ngOnInit(): void {
    this.loadStudents();
  }

  loadStudents(): void {
    this.loading.set(true);
    this.errorMessage.set('');
    this.studentService
      .getStudents()
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (rows) => {
          this.students.set(rows);
          this.dataSource.data = rows;
          this.applyFilters(false);
          this.clampPaginatorPage();
        },
        error: (err: FriendlyApiError) => {
          this.errorMessage.set(err.message);
          this.snackBar.open('Unable to connect to backend.', 'Close', { duration: 4000 });
        },
      });
  }

  onSearchChange(value: string): void {
    this.searchQuery.set(value);
    this.applyFilters(true);
  }

  onDepartmentChange(value: string): void {
    this.departmentFilter.set(value);
    this.applyFilters(true);
  }

  onResultChange(value: 'ALL' | 'PASS' | 'FAIL'): void {
    this.resultFilter.set(value);
    this.applyFilters(true);
  }

  clearFilters(): void {
    this.searchQuery.set('');
    this.departmentFilter.set('ALL');
    this.resultFilter.set('ALL');
    this.applyFilters(true);
  }

  private applyFilters(resetPage: boolean): void {
    const criteria: FilterCriteria = {
      search: this.searchQuery(),
      department: this.departmentFilter(),
      result: this.resultFilter(),
    };
    this.dataSource.filter = JSON.stringify(criteria);
    this.filteredCount.set(this.dataSource.filteredData.length);
    if (resetPage && this._paginator) {
      this._paginator.firstPage();
    } else {
      this.clampPaginatorPage();
    }
  }

  /** Prevents landing on an empty invalid page after deleting the last row on the final page. */
  clampPaginatorPage(): void {
    if (!this._paginator) return;
    const total = this.dataSource.filteredData.length;
    const pageSize = this._paginator.pageSize || 5;
    const maxPageIndex = Math.max(0, Math.ceil(total / pageSize) - 1);
    if (this._paginator.pageIndex > maxPageIndex) {
      this._paginator.pageIndex = maxPageIndex;
      this.dataSource.paginator = this._paginator;
    }
  }

  openDeleteDialog(student: StudentDto): void {
    if (this.deletingId() !== null) return;

    const dialogRef = this.dialog.open(DeleteStudentDialog, {
      data: {
        studentId: student.studentId,
        studentName: student.studentName,
      },
      width: '420px',
      maxWidth: 'calc(100vw - 32px)',
    });

    dialogRef.afterClosed().subscribe((confirmed) => {
      if (confirmed === true) {
        this.executeDelete(student);
      }
    });
  }

  private executeDelete(student: StudentDto): void {
    this.deletingId.set(student.studentId);
    this.errorMessage.set('');
    this.studentService
      .deleteStudent(student.studentId)
      .pipe(finalize(() => this.deletingId.set(null)))
      .subscribe({
        next: () => {
          this.snackBar.open(
            `Student #${student.studentId} (${student.studentName}) deleted successfully.`,
            'Close',
            { duration: 3500 },
          );
          this.loadStudents();
        },
        error: (err: FriendlyApiError) => {
          this.errorMessage.set(err.message);
          this.snackBar.open(`Failed to delete student: ${err.message}`, 'Close', {
            duration: 4500,
          });
        },
      });
  }

  getDepartmentLabel(student: StudentDto): string {
    return getDepartmentLabel(student);
  }

  getGrade(marks: number): string {
    return calculateStudentGrade(marks);
  }

  getBarColor(marks: number): string {
    return getMarksBarColor(marks);
  }

  getPassStatus(marks: number): 'PASS' | 'FAIL' {
    return getPassStatus(marks);
  }
}
