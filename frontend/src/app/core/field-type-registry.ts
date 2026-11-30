import { FieldDefinition, FieldType } from './models/field.model';

export interface FieldTypeMeta {
  type: FieldType;
  label: string;
  icon: string;
}

export const FIELD_TYPE_REGISTRY: FieldTypeMeta[] = [
  { type: 'text', label: 'Text', icon: 'Aa' },
  { type: 'number', label: 'Number', icon: '#' },
  { type: 'date', label: 'Date', icon: '📅' },
  { type: 'dropdown', label: 'Dropdown', icon: '▾' },
];

let nextFieldSeq = 1;

/** A fresh, uniquely-keyed field definition when a palette item is dropped onto the canvas. */
export function createDefaultField(type: FieldType): FieldDefinition {
  const seq = nextFieldSeq++;
  const base: FieldDefinition = { key: `field${seq}`, type, label: `New ${type} field`, required: false };

  if (type === 'dropdown') {
    base.options = [
      { label: 'Option 1', value: 'option_1' },
      { label: 'Option 2', value: 'option_2' },
    ];
  }

  return base;
}

export function fieldTypeLabel(type: FieldType): string {
  return FIELD_TYPE_REGISTRY.find((f) => f.type === type)?.label ?? type;
}
