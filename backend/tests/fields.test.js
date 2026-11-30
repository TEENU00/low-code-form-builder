const { buildField } = require('../src/fields/fieldFactory');

describe('field validation', () => {
  test('TextField enforces required + length', () => {
    const field = buildField({ key: 'name', type: 'text', label: 'Name', required: true, maxLength: 5 });
    expect(field.validate('')).toEqual(['"Name" is required']);
    expect(field.validate('toolong')).toEqual(['"Name" must be at most 5 characters']);
    expect(field.validate('ok')).toEqual([]);
  });

  test('NumberField enforces range and integer-only', () => {
    const field = buildField({ key: 'age', type: 'number', label: 'Age', min: 0, max: 120, integerOnly: true });
    expect(field.validate(-1)).toEqual(['"Age" must be at least 0']);
    expect(field.validate(12.5)).toEqual(['"Age" must be a whole number']);
    expect(field.validate(30)).toEqual([]);
  });

  test('DateField enforces min/max date', () => {
    const field = buildField({ key: 'due', type: 'date', label: 'Due', minDate: '2024-01-01' });
    expect(field.validate('2023-12-31')).toEqual(['"Due" must be on or after 2024-01-01']);
    expect(field.validate('2024-06-01')).toEqual([]);
  });

  test('DropdownField enforces allowed values and requires options', () => {
    const field = buildField({
      key: 'priority',
      type: 'dropdown',
      label: 'Priority',
      options: [{ label: 'Low', value: 'low' }, { label: 'High', value: 'high' }],
    });
    expect(field.validate('medium')).toEqual(['"Priority" must be one of: low, high']);
    expect(field.validate('high')).toEqual([]);
    expect(() => buildField({ key: 'bad', type: 'dropdown', label: 'Bad', options: [] })).toThrow();
  });

  test('optional empty fields skip type checks', () => {
    const field = buildField({ key: 'nickname', type: 'text', label: 'Nickname', required: false, maxLength: 3 });
    expect(field.validate(undefined)).toEqual([]);
    expect(field.validate('')).toEqual([]);
  });

  test('unknown field type is rejected', () => {
    expect(() => buildField({ key: 'x', type: 'checkbox', label: 'X' })).toThrow(/Unknown field type/);
  });
});
