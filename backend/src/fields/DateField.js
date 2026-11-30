const BaseField = require('./BaseField');

class DateField extends BaseField {
  static typeName = 'date';

  constructor(definition = {}) {
    super(definition);
    this.minDate = definition.minDate ? new Date(definition.minDate) : null;
    this.maxDate = definition.maxDate ? new Date(definition.maxDate) : null;
  }

  validate(value) {
    const errors = super.validate(value);
    if (this.isEmptyAndOptional(value) || errors.length) return errors;
    if (value === undefined || value === null) return errors;

    const date = new Date(value);
    if (Number.isNaN(date.getTime())) {
      errors.push(`"${this.label}" must be a valid date`);
      return errors;
    }
    if (this.minDate && date < this.minDate) {
      errors.push(`"${this.label}" must be on or after ${this.minDate.toISOString().slice(0, 10)}`);
    }
    if (this.maxDate && date > this.maxDate) {
      errors.push(`"${this.label}" must be on or before ${this.maxDate.toISOString().slice(0, 10)}`);
    }

    return errors;
  }
}

module.exports = DateField;
