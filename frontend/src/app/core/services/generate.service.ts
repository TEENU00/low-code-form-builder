import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_BASE_URL } from '../api-config';
import { FieldDefinition } from '../models/field.model';

export interface GeneratedSchema {
  schema: {
    name: string;
    description: string;
    fields: FieldDefinition[];
  };
  generatedBy: string;
  fallbackReason?: string;
}

@Injectable({ providedIn: 'root' })
export class GenerateService {
  private http = inject(HttpClient);

  generate(description: string): Observable<GeneratedSchema> {
    return this.http.post<GeneratedSchema>(`${API_BASE_URL}/generate-schema`, { description });
  }
}
