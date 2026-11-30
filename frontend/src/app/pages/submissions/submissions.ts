import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { DatePipe } from '@angular/common';
import { FormService } from '../../core/services/form.service';
import { SubmissionService } from '../../core/services/submission.service';
import { FormSchema } from '../../core/models/form-schema.model';
import { Submission, SubmissionStatus } from '../../core/models/submission.model';
import { extractApiError } from '../../core/api-error';

@Component({
  selector: 'app-submissions',
  standalone: true,
  imports: [RouterLink, FormsModule, DatePipe],
  templateUrl: './submissions.html',
  styleUrl: './submissions.css',
})
export class SubmissionsComponent {
  private formService = inject(FormService);
  private submissionService = inject(SubmissionService);
  private route = inject(ActivatedRoute);

  formId = signal<string | null>(null);
  formSchema = signal<FormSchema | null>(null);
  submissions = signal<Submission[]>([]);
  statusFilter = signal<SubmissionStatus | ''>('');

  loading = signal(true);
  error = signal<string | null>(null);

  constructor() {
    this.route.paramMap.pipe(takeUntilDestroyed(inject(DestroyRef))).subscribe((params) => {
      this.formId.set(params.get('id'));
      this.formService.get(this.formId()!).subscribe({ next: (schema) => this.formSchema.set(schema) });
      this.refresh();
    });
  }

  refresh() {
    const formId = this.formId();
    if (!formId) return;

    this.loading.set(true);
    this.error.set(null);
    const filter = this.statusFilter() || undefined;

    this.submissionService.list(formId, filter).subscribe({
      next: (subs) => {
        this.submissions.set(subs);
        this.loading.set(false);
      },
      error: (err) => {
        this.error.set(extractApiError(err));
        this.loading.set(false);
      },
    });
  }

  summarize(submission: Submission): string {
    const entries = Object.entries(submission.data ?? {}).slice(0, 2);
    if (entries.length === 0) return '(empty draft)';
    return entries.map(([key, value]) => `${key}: ${value}`).join(', ');
  }

  setStatus(submission: Submission, status: SubmissionStatus) {
    const formId = this.formId();
    if (!formId) return;

    this.submissionService.setStatus(formId, submission._id, status).subscribe({
      next: () => this.refresh(),
      error: (err) => this.error.set(extractApiError(err)),
    });
  }

  deleteSubmission(submission: Submission) {
    const formId = this.formId();
    if (!formId) return;
    if (!confirm('Delete this submission? This cannot be undone.')) return;

    this.submissionService.delete(formId, submission._id).subscribe({
      next: () => this.refresh(),
      error: (err) => this.error.set(extractApiError(err)),
    });
  }
}
