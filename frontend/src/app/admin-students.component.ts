import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { AuthService } from './auth.service';
import { Student } from './feature-models';
import { StudentService } from './student.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-admin-students',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <main class="admin-students">
      <header class="topbar">
        <div>
          <p class="eyebrow">SKILLSPHERE NEXUS &bull; ADMINISTRATION</p>
          <h1>Student accounts</h1>
          <p>Create separate student profiles and issue their initial sign-in credentials.</p>
        </div>
        <button class="secondary-btn" type="button" (click)="goBack()">Back to workspace</button>
      </header>

      <p class="error-message" role="alert" *ngIf="errorMessage">{{ errorMessage }}</p>
      <p class="success-message" role="status" *ngIf="successMessage">{{ successMessage }}</p>

      <section class="panel">
        <h2>Create a student account</h2>
        <form #studentForm="ngForm" (ngSubmit)="createStudent()">
          <div class="form-grid">
            <label>Student name
              <input name="name" [(ngModel)]="form.name" required maxlength="100" />
            </label>
            <label>Student email
              <input name="email" type="email" [(ngModel)]="form.email" required email maxlength="150" />
            </label>
            <label>Program
              <input name="program" [(ngModel)]="form.program" required maxlength="150" />
            </label>
            <label>Sign-in username
              <input name="username" type="email" [(ngModel)]="form.username" required email maxlength="150" />
            </label>
            <label>Temporary password
              <input name="password" type="password" [(ngModel)]="form.password" required minlength="12" maxlength="72" autocomplete="new-password" />
            </label>
          </div>
          <p class="helper">Student credentials receive only the STUDENT role. Share passwords through an approved secure channel.</p>
          <button class="primary-btn" type="submit" [disabled]="studentForm.invalid || saving">
            {{ saving ? 'Creating...' : 'Create student account' }}
          </button>
        </form>
      </section>

      <section class="panel">
        <div class="panel-heading">
          <div><h2>Student directory</h2><p>Student profiles are separate from employee records.</p></div>
          <button class="secondary-btn" type="button" (click)="loadStudents()">Refresh</button>
        </div>
        <p *ngIf="loading">Loading students...</p>
                <div class="table-search-bar" *ngIf="!loading && students.length > 0">
          <span class="search-input-icon"><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" class="search-svg"><circle cx="8.5" cy="8.5" r="5.5"></circle><line x1="12.5" y1="12.5" x2="17" y2="17"></line></svg></span>
          <input
            type="search"
            class="table-search-input"
            [(ngModel)]="studentSearch"
            placeholder="Search students by name, email, program..."
          />
          <button *ngIf="studentSearch" class="search-clear-btn" (click)="studentSearch = ''">&times;</button>
        </div>
        <div class="table-wrap" *ngIf="!loading">
          <table>
            <thead><tr><th>NAME</th><th>EMAIL</th><th>PROGRAM</th></tr></thead>
            <tbody>
              <tr *ngFor="let student of filteredStudents">
                <td>{{ student.name }}</td>
                <td>{{ student.email }}</td>
                <td>{{ student.program }}</td>
              </tr>
              <tr *ngIf="students.length === 0"><td colspan="3">No student profiles have been created.</td></tr>
            </tbody>
          </table>
        </div>
      </section>
    </main>
  `,
  styles: [`
    :host {
      display: block;
      min-height: 100vh;
      padding: 20px 24px 40px;
      background: #f8fafc;
      color: #0f172a;
      font-family: var(--font-family, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif);
    }
    .admin-students { max-width: 1200px; margin: 0 auto; }
    .topbar {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 16px;
      padding: 16px 20px;
      margin-bottom: 18px;
      background: #ffffff;
      border: 1px solid #e2e8f0;
      border-radius: 10px;
    }
    .eyebrow {
      margin: 0 0 2px;
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 0.06em;
      color: #2563eb;
      text-transform: uppercase;
    }
    .topbar h1 { margin: 0 0 3px; font-size: 22px; font-weight: 700; color: #0f172a; }
    .topbar p { margin: 0; font-size: 13px; color: #64748b; }
    .panel-heading { display: flex; justify-content: space-between; align-items: center; gap: 16px; margin-bottom: 12px; }
    .panel {
      margin: 0 0 18px;
      padding: 20px 22px;
      background: #ffffff;
      border: 1px solid #e2e8f0;
      border-radius: 10px;
    }
    .panel h2 { margin-top: 0; margin-bottom: 6px; font-size: 17px; font-weight: 700; color: #0f172a; }
    .panel p { color: #64748b; font-size: 13px; margin: 4px 0 14px; }
    .form-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); align-items: end; gap: 14px 18px; margin-bottom: 16px; }
    label { display: flex; flex-direction: column; gap: 5px; min-width: 0; font-size: 12.5px; font-weight: 600; color: #334155; }
    .primary-btn, .secondary-btn {
      height: 36px;
      min-height: 36px;
      padding: 0 15px;
      border: 1px solid transparent;
      border-radius: 6px;
      font-family: inherit;
      font-size: 13px;
      font-weight: 600;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      justify-content: center;
    }
    .primary-btn { background: #2563eb; color: #ffffff; }
    .primary-btn:hover:not(:disabled) { background: #1d4ed8; }
    .secondary-btn { background: #ffffff; color: #334155; border-color: #cbd5e1; }
    .secondary-btn:hover:not(:disabled) { background: #f1f5f9; }
    button:disabled { opacity: 0.52; cursor: not-allowed; }
    .helper { color: #64748b; font-size: 12.5px; margin: 0 0 14px; }
    .table-wrap { overflow-x: auto; border: 1px solid #e2e8f0; border-radius: 8px; }
    table { width: 100%; border-collapse: collapse; text-align: left; }
    th, td { padding: 10px 14px; border-bottom: 1px solid #f1f5f9; font-size: 13.5px; }
    th { background: #f8fafc; color: #475569; font-size: 11px; font-weight: 700; text-transform: uppercase; border-bottom: 1px solid #e2e8f0; }
    tbody tr:hover td { background: #f8fafc; }
    .error-message, .success-message { padding: 10px 14px; border-radius: 8px; font-size: 13px; font-weight: 600; margin: 0 0 16px; }
    .error-message { background: #fef2f2; color: #991b1b; border: 1px solid #fecaca; }
    .success-message { background: #f0fdf4; color: #166534; border: 1px solid #bbf7d0; }
    @media (max-width: 650px) { :host { padding: 14px; } .topbar, .panel-heading { align-items: flex-start; flex-direction: column; } .form-grid { grid-template-columns: 1fr; } .panel { padding: 16px; } }
  `]
})
export class AdminStudentsComponent implements OnInit {
  students: Student[] = [];
  loading = true;
  saving = false;
  errorMessage = '';
  studentSearch = '';

  get filteredStudents(): Student[] {
    const q = this.studentSearch.trim().toLowerCase();
    if (!q) return this.students;
    return this.students.filter(s =>
      (s.name && s.name.toLowerCase().includes(q)) ||
      (s.email && s.email.toLowerCase().includes(q)) ||
      (s.program && s.program.toLowerCase().includes(q))
    );
  }
  successMessage = '';
  form = { username: '', password: '', name: '', email: '', program: '' };

  constructor(
    private readonly authService: AuthService,
    private readonly studentService: StudentService,
    private readonly router: Router
  ) {}

  ngOnInit(): void {
    this.loadStudents();
  }

  loadStudents(): void {
    this.loading = true;
    this.studentService.getStudents().subscribe({
      next: (students) => {
        this.students = students;
        this.loading = false;
      },
      error: () => {
        this.loading = false;
        this.errorMessage = 'Could not load the student directory.';
      }
    });
  }

  createStudent(): void {
    this.saving = true;
    this.errorMessage = '';
    this.successMessage = '';
    this.authService.createStudentAccount(this.form).subscribe({
      next: (response) => {
        this.saving = false;
        this.form = { username: '', password: '', name: '', email: '', program: '' };
        this.successMessage = `Student account created with the ${response.role} role.`;
        this.loadStudents();
      },
      error: (error: HttpErrorResponse) => {
        this.saving = false;
        if (error.status === 409) {
          this.errorMessage = 'That username or student email is already registered.';
        } else if (error.status === 400) {
          const backendMessage = error.error?.message;
          this.errorMessage = typeof backendMessage === 'string' && backendMessage.trim()
            ? backendMessage
            : 'Check that all fields are valid and the password is 12-72 UTF-8 bytes.';
        } else if (error.status === 401) {
          this.errorMessage = 'Your session has expired. Sign in again as an HR administrator.';
        } else if (error.status === 403) {
          this.errorMessage = 'Only an HR administrator can create student accounts.';
        } else {
          this.errorMessage = `Could not create the student account (HTTP ${error.status || 'unknown'}). Check that the backend is running.`;
        }
      }
    });
  }

  goBack(): void {
    void this.router.navigateByUrl('/hr');
  }
}
