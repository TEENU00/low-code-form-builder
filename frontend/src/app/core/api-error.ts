import { HttpErrorResponse } from '@angular/common/http';

/** The Express backend reports failures as either `{ error }` or `{ errors: string[] }`. */
export function extractApiError(err: unknown): string {
  if (err instanceof HttpErrorResponse) {
    const body = err.error;
    if (body?.errors?.length) return body.errors.join('; ');
    if (body?.error) return body.error;
    return err.message;
  }
  return 'Something went wrong';
}
