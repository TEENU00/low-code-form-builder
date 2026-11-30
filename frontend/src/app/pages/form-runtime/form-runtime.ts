import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Observable, switchMap } from 'rxjs';
import { FormService } from '../../core/services/form.service';
import { SubmissionService } from '../../core/services/submission.service';
import { FormSchema } from '../../core/models/form-schema.model';
import { Submission, SubmissionStatus } from '../../core/models/submission.model';
import { extractApiError } from '../../core/api-error';

@Component({
  selector: 'app-form-runtime',
  standalone: true,
  imports: [RouterLink, FormsModule],
  templateUrl: './form-runtime.html',
  styleUrl: './form-runtime.css',
})
export class FormRuntimeComponent {
  private formService = inject(FormService);
  private submissionService = inject(SubmissionService);
  private route = inject(ActivatedRoute);

  formId = signal<string | null>(null);
  submissionId = signal<string | null>(null);
  formSchema = signal<FormSchema | null>(null);
  values = signal<Record<string, unknown>>({});
  status = signal<SubmissionStatus>('Draft');

  loading = signal(true);
  saving = signal(false);
  error = signal<string | null>(null);
  savedMessage = signal<string | null>(null);

  constructor() {
    this.route.paramMap.pipe(takeUntilDestroyed(inject(DestroyRef))).subscribe((params) => {
      this.formId.set(params.get('id'));
      this.submissionId.set(params.get('submissionId'));
      this.load();
    });
  }

  private load() {
    const formId = this.formId();
    if (!formId) return;

    this.loading.set(true);
    this.error.set(null);

    this.formService.get(formId).subscribe({
      next: (schema) => {
        this.formSchema.set(schema);
        const submissionId = this.submissionId();
        if (submissionId) {
          this.submissionService.get(formId, submissionId).subscribe({
            next: (sub) => {
              this.values.set(sub.data ?? {});
              this.status.set(sub.status);
              this.loading.set(false);
            },
            error: (err) => {
              this.error.set(extractApiError(err));
              this.loading.set(false);
            },
          });
        } else {
          this.values.set({});
          this.loading.set(false);
        }
      },
      error: (err) => {
        this.error.set(extractApiError(err));
        this.loading.set(false);
      },
    });
  }

  setValue(key: string, value: unknown) {
    this.values.set({ ...this.values(), [key]: value });
  }

  private persist(): Observable<Submission> {
    const formId = this.formId()!;
    const submissionId = this.submissionId();
    return submissionId
      ? this.submissionService.update(formId, submissionId, this.values())
      : this.submissionService.create(formId, this.values());
  }

  saveDraft() {
    this.saving.set(true);
    this.error.set(null);
    this.savedMessage.set(null);

    this.persist().subscribe({
      next: (sub) => {
        this.submissionId.set(sub._id);
        this.status.set(sub.status);
        this.saving.set(false);
        this.savedMessage.set('Draft saved');
      },
      error: (err) => {
        this.saving.set(false);
        this.error.set(extractApiError(err));
      },
    });
  }

  submitForApproval() {
    this.saving.set(true);
    this.error.set(null);
    this.savedMessage.set(null);

    this.persist()
      .pipe(
        switchMap((sub) => {
          this.submissionId.set(sub._id);
          return this.submissionService.setStatus(this.formId()!, sub._id, 'Submitted');
        })
      )
      .subscribe({
        next: (sub) => {
          this.status.set(sub.status);
          this.saving.set(false);
          this.savedMessage.set('Submitted for approval');
        },
        error: (err) => {
          this.saving.set(false);
          this.error.set(extractApiError(err));
        },
      });
  }
}
