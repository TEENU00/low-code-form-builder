export type SubmissionStatus = 'Draft' | 'Submitted' | 'Approved';

export interface SubmissionStatusEvent {
  from?: SubmissionStatus;
  to: SubmissionStatus;
  at: string;
}

export interface Submission {
  _id: string;
  formId: string;
  data: Record<string, unknown>;
  status: SubmissionStatus;
  statusHistory: SubmissionStatusEvent[];
  createdAt: string;
  updatedAt: string;
}
