import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import {
  CdkDragDrop,
  DragDropModule,
  moveItemInArray,
} from '@angular/cdk/drag-drop';
import { FormService } from '../../core/services/form.service';
import { DraftSchemaStore } from '../../core/services/draft-schema-store';
import { FormSchemaInput } from '../../core/models/form-schema.model';
import { DropdownOption, FieldDefinition } from '../../core/models/field.model';
import { FIELD_TYPE_REGISTRY, FieldTypeMeta, createDefaultField } from '../../core/field-type-registry';
import { extractApiError } from '../../core/api-error';

@Component({
  selector: 'app-form-designer',
  standalone: true,
  imports: [RouterLink, FormsModule, DragDropModule],
  templateUrl: './form-designer.html',
  styleUrl: './form-designer.css',
})
export class FormDesignerComponent {
  private formService = inject(FormService);
  private draftStore = inject(DraftSchemaStore);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  readonly paletteItems = FIELD_TYPE_REGISTRY;

  formId = signal<string | null>(null);
  name = signal('');
  description = signal('');
  fields = signal<FieldDefinition[]>([]);
  selectedIndex = signal<number | null>(null);

  loading = signal(false);
  saving = signal(false);
  error = signal<string | null>(null);
  savedMessage = signal<string | null>(null);

  selectedField = computed<FieldDefinition | null>(() => {
    const idx = this.selectedIndex();
    return idx === null ? null : this.fields()[idx] ?? null;
  });

  constructor() {
    this.route.paramMap.pipe(takeUntilDestroyed(inject(DestroyRef))).subscribe((params) => {
      const id = params.get('id');
      this.formId.set(id && id !== 'new' ? id : null);
      this.loadForm();
    });
  }

  private loadForm() {
    this.error.set(null);
    this.savedMessage.set(null);
    this.selectedIndex.set(null);

    const id = this.formId();
    if (!id) {
      const draft = this.draftStore.take();
      this.name.set(draft?.name ?? '');
      this.description.set(draft?.description ?? '');
      this.fields.set(draft?.fields ?? []);
      return;
    }

    this.loading.set(true);
    this.formService.get(id).subscribe({
      next: (form) => {
        this.name.set(form.name);
        this.description.set(form.description ?? '');
        this.fields.set(form.fields);
        this.loading.set(false);
      },
      error: (err) => {
        this.error.set(extractApiError(err));
        this.loading.set(false);
      },
    });
  }

  onCanvasDrop(event: CdkDragDrop<FieldDefinition[]>) {
    if (event.previousContainer === event.container) {
      const updated = [...this.fields()];
      moveItemInArray(updated, event.previousIndex, event.currentIndex);
      this.fields.set(updated);
      if (this.selectedIndex() === event.previousIndex) this.selectedIndex.set(event.currentIndex);
      return;
    }

    // Dropped from the palette: insert a brand-new field, leave the palette untouched.
    const meta = event.item.data as FieldTypeMeta;
    const updated = [...this.fields()];
    updated.splice(event.currentIndex, 0, createDefaultField(meta.type));
    this.fields.set(updated);
    this.selectedIndex.set(event.currentIndex);
  }

  selectField(index: number) {
    this.selectedIndex.set(index);
  }

  removeField(index: number, event: Event) {
    event.stopPropagation();
    const updated = [...this.fields()];
    updated.splice(index, 1);
    this.fields.set(updated);

    const selected = this.selectedIndex();
    if (selected === index) this.selectedIndex.set(null);
    else if (selected !== null && selected > index) this.selectedIndex.set(selected - 1);
  }

  updateSelectedField(patch: Partial<FieldDefinition>) {
    const idx = this.selectedIndex();
    if (idx === null) return;
    const updated = [...this.fields()];
    updated[idx] = { ...updated[idx], ...patch };
    this.fields.set(updated);
  }

  addOption() {
    const field = this.selectedField();
    if (!field) return;
    const n = (field.options?.length ?? 0) + 1;
    const options = [...(field.options ?? []), { label: `Option ${n}`, value: `option_${n}` }];
    this.updateSelectedField({ options });
  }

  updateOption(index: number, patch: Partial<DropdownOption>) {
    const field = this.selectedField();
    if (!field?.options) return;
    const options = field.options.map((opt, i) => (i === index ? { ...opt, ...patch } : opt));
    this.updateSelectedField({ options });
  }

  removeOption(index: number) {
    const field = this.selectedField();
    if (!field?.options) return;
    this.updateSelectedField({ options: field.options.filter((_, i) => i !== index) });
  }

  save() {
    const name = this.name().trim();
    if (!name) {
      this.error.set('Form name is required');
      return;
    }

    const fields = this.fields();
    if (fields.some((f) => !f.key.trim())) {
      this.error.set('Every field needs a key');
      return;
    }
    if (new Set(fields.map((f) => f.key)).size !== fields.length) {
      this.error.set('Field keys must be unique');
      return;
    }

    this.error.set(null);
    this.savedMessage.set(null);
    this.saving.set(true);

    const input: FormSchemaInput = { name, description: this.description().trim(), fields };
    const id = this.formId();
    const request = id ? this.formService.update(id, input) : this.formService.create(input);

    request.subscribe({
      next: (form) => {
        this.saving.set(false);
        this.savedMessage.set('Saved');
        if (!id) this.router.navigate(['/designer', form._id]);
      },
      error: (err) => {
        this.saving.set(false);
        this.error.set(extractApiError(err));
      },
    });
  }
}
