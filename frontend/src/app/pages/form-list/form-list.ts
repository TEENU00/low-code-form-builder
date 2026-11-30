import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { DatePipe } from '@angular/common';
import { FormService } from '../../core/services/form.service';
import { GenerateService, GeneratedSchema } from '../../core/services/generate.service';
import { DraftSchemaStore } from '../../core/services/draft-schema-store';
import { FormSchemaSummary } from '../../core/models/form-schema.model';
import { extractApiError } from '../../core/api-error';

@Component({
  selector: 'app-form-list',
  standalone: true,
  imports: [RouterLink, FormsModule, DatePipe],
  templateUrl: './form-list.html',
  styleUrl: './form-list.css',
})
export class FormListComponent {
  private formService = inject(FormService);
  private generateService = inject(GenerateService);
  private draftStore = inject(DraftSchemaStore);
  private router = inject(Router);

  forms = signal<FormSchemaSummary[]>([]);
  loading = signal(true);
  error = signal<string | null>(null);

  description = signal('');
  generating = signal(false);
  generated = signal<GeneratedSchema | null>(null);
  generateError = signal<string | null>(null);

  constructor() {
    this.refresh();
  }

  refresh() {
    this.loading.set(true);
    this.formService.list().subscribe({
      next: (forms) => {
        this.forms.set(forms);
        this.loading.set(false);
      },
      error: (err) => {
        this.error.set(extractApiError(err));
        this.loading.set(false);
      },
    });
  }

  generateSchema() {
    const description = this.description().trim();
    if (!description) return;

    this.generating.set(true);
    this.generateError.set(null);
    this.generated.set(null);

    this.generateService.generate(description).subscribe({
      next: (result) => {
        this.generated.set(result);
        this.generating.set(false);
      },
      error: (err) => {
        this.generateError.set(extractApiError(err));
        this.generating.set(false);
      },
    });
  }

  openGeneratedInDesigner() {
    const result = this.generated();
    if (!result) return;
    this.draftStore.set(result.schema);
    this.router.navigate(['/designer/new']);
  }

  deleteForm(form: FormSchemaSummary) {
    if (!confirm(`Delete "${form.name}"? Its submissions will remain but the form definition will be gone.`)) return;
    this.formService.delete(form._id).subscribe({
      next: () => this.refresh(),
      error: (err) => this.error.set(extractApiError(err)),
    });
  }
}
