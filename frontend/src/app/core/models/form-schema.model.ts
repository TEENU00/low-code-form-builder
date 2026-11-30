import { FieldDefinition } from './field.model';

export type FormStatus = 'draft' | 'published';

export interface FormSchemaSummary {
  _id: string;
  name: string;
  description?: string;
  status: FormStatus;
  createdAt: string;
  updatedAt: string;
}

export interface FormSchema extends FormSchemaSummary {
  fields: FieldDefinition[];
}

export interface FormSchemaInput {
  name: string;
  description?: string;
  fields: FieldDefinition[];
  status?: FormStatus;
}
