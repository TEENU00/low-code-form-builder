import { Injectable } from '@angular/core';
import { FormSchemaInput } from '../models/form-schema.model';

/**
 * Hands an AI-generated schema from the form list page to the designer's
 * "new form" route without round-tripping it through the backend or a URL.
 */
@Injectable({ providedIn: 'root' })
export class DraftSchemaStore {
  private pending: FormSchemaInput | null = null;

  set(schema: FormSchemaInput) {
    this.pending = schema;
  }

  /** Reads and clears the pending draft so it isn't reused by a later visit. */
  take(): FormSchemaInput | null {
    const value = this.pending;
    this.pending = null;
    return value;
  }
}
