import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_BASE_URL } from '../api-config';
import { FormSchema, FormSchemaInput, FormSchemaSummary } from '../models/form-schema.model';

@Injectable({ providedIn: 'root' })
export class FormService {
  private http = inject(HttpClient);
  private base = `${API_BASE_URL}/forms`;

  list(): Observable<FormSchemaSummary[]> {
    return this.http.get<FormSchemaSummary[]>(this.base);
  }

  get(id: string): Observable<FormSchema> {
    return this.http.get<FormSchema>(`${this.base}/${id}`);
  }

  create(input: FormSchemaInput): Observable<FormSchema> {
    return this.http.post<FormSchema>(this.base, input);
  }

  update(id: string, input: FormSchemaInput): Observable<FormSchema> {
    return this.http.put<FormSchema>(`${this.base}/${id}`, input);
  }

  delete(id: string): Observable<void> {
    return this.http.delete<void>(`${this.base}/${id}`);
  }
}
