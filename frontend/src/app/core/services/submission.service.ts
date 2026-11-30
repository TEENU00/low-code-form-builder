import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_BASE_URL } from '../api-config';
import { Submission, SubmissionStatus } from '../models/submission.model';

@Injectable({ providedIn: 'root' })
export class SubmissionService {
  private http = inject(HttpClient);

  private base(formId: string) {
    return `${API_BASE_URL}/forms/${formId}/submissions`;
  }

  list(formId: string, status?: SubmissionStatus): Observable<Submission[]> {
    const url = status ? `${this.base(formId)}?status=${status}` : this.base(formId);
    return this.http.get<Submission[]>(url);
  }

  get(formId: string, submissionId: string): Observable<Submission> {
    return this.http.get<Submission>(`${this.base(formId)}/${submissionId}`);
  }

  create(formId: string, data: Record<string, unknown>): Observable<Submission> {
    return this.http.post<Submission>(this.base(formId), { data });
  }

  update(formId: string, submissionId: string, data: Record<string, unknown>): Observable<Submission> {
    return this.http.put<Submission>(`${this.base(formId)}/${submissionId}`, { data });
  }

  delete(formId: string, submissionId: string): Observable<void> {
    return this.http.delete<void>(`${this.base(formId)}/${submissionId}`);
  }

  setStatus(formId: string, submissionId: string, status: SubmissionStatus): Observable<Submission> {
    return this.http.patch<Submission>(`${this.base(formId)}/${submissionId}/status`, { status });
  }
}
