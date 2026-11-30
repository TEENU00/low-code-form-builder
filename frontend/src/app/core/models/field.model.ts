export type FieldType = 'text' | 'number' | 'date' | 'dropdown';

export interface DropdownOption {
  label: string;
  value: string;
}

export interface FieldDefinition {
  key: string;
  type: FieldType;
  label: string;
  required?: boolean;

  // TextField
  minLength?: number;
  maxLength?: number;
  pattern?: string;

  // NumberField
  min?: number;
  max?: number;
  integerOnly?: boolean;

  // DateField
  minDate?: string;
  maxDate?: string;

  // DropdownField
  options?: DropdownOption[];
  multiple?: boolean;
}
