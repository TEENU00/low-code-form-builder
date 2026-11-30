const BaseField = require('./BaseField');

class NumberField extends BaseField {
  static typeName = 'number';

  constructor(definition = {}) {
    super(definition);
    this.min = definition.min ?? null;
    this.max = definition.max ?? null;
    this.integerOnly = Boolean(definition.integerOnly);
  }

  validate(value) {
    const errors = super.validate(value);
    if (this.isEmptyAndOptional(value) || errors.length) return errors;
    if (value === undefined || value === null) return errors;

    const num = typeof value === 'string' && value.trim() !== '' ? Number(value) : value;

    if (typeof num !== 'number' || Number.isNaN(num)) {
      errors.push(`"${this.label}" must be a number`);
      return errors;
    }
    if (this.integerOnly && !Number.isInteger(num)) {
      errors.push(`"${this.label}" must be a whole number`);
    }
    if (this.min !== null && num < this.min) {
      errors.push(`"${this.label}" must be at least ${this.min}`);
    }
    if (this.max !== null && num > this.max) {
      errors.push(`"${this.label}" must be at most ${this.max}`);
    }

    return errors;
  }
}

module.exports = NumberField;
