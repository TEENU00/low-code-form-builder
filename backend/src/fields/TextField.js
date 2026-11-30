const BaseField = require('./BaseField');

class TextField extends BaseField {
  static typeName = 'text';

  constructor(definition = {}) {
    super(definition);
    this.minLength = definition.minLength ?? null;
    this.maxLength = definition.maxLength ?? null;
    this.pattern = definition.pattern ?? null;
  }

  validate(value) {
    const errors = super.validate(value);
    if (this.isEmptyAndOptional(value) || errors.length) return errors;
    if (value === undefined || value === null) return errors;

    if (typeof value !== 'string') {
      errors.push(`"${this.label}" must be text`);
      return errors;
    }

    if (this.minLength !== null && value.length < this.minLength) {
      errors.push(`"${this.label}" must be at least ${this.minLength} characters`);
    }
    if (this.maxLength !== null && value.length > this.maxLength) {
      errors.push(`"${this.label}" must be at most ${this.maxLength} characters`);
    }
    if (this.pattern && !new RegExp(this.pattern).test(value)) {
      errors.push(`"${this.label}" does not match the required format`);
    }

    return errors;
  }
}

module.exports = TextField;
