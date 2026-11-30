const BaseField = require('./BaseField');

class DropdownField extends BaseField {
  static typeName = 'dropdown';

  constructor(definition = {}) {
    super(definition);
    this.options = Array.isArray(definition.options) ? definition.options : [];
    this.multiple = Boolean(definition.multiple);

    if (this.options.length === 0) {
      throw new Error(`Dropdown field "${this.key}" must define at least one option`);
    }
  }

  get validValues() {
    return this.options.map((opt) => (typeof opt === 'object' ? opt.value : opt));
  }

  validate(value) {
    const errors = super.validate(value);
    if (this.isEmptyAndOptional(value) || errors.length) return errors;
    if (value === undefined || value === null) return errors;

    const values = this.multiple ? value : [value];
    if (this.multiple && !Array.isArray(value)) {
      errors.push(`"${this.label}" must be a list of values`);
      return errors;
    }

    const allowed = this.validValues;
    for (const v of values) {
      if (!allowed.includes(v)) {
        errors.push(`"${this.label}" must be one of: ${allowed.join(', ')}`);
        break;
      }
    }

    return errors;
  }
}

module.exports = DropdownField;
