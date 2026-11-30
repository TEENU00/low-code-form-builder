/**
 * Base class for every field type the form designer can place on a form.
 * Subclasses override `validate()` and must call `super.validate(value)`
 * first so the shared `required` check always runs.
 */
class BaseField {
  constructor(definition = {}) {
    const { key, label, required = false, type } = definition;

    if (!key) throw new Error('Field definition is missing "key"');
    if (!label) throw new Error(`Field "${key}" is missing "label"`);

    this.key = key;
    this.label = label;
    this.required = Boolean(required);
    this.type = type || this.constructor.typeName;
    this.definition = definition;
  }

  /**
   * @param {*} value
   * @returns {string[]} list of error messages; empty array means valid
   */
  validate(value) {
    const errors = [];
    const isEmpty = value === undefined || value === null || value === '';

    if (this.required && isEmpty) {
      errors.push(`"${this.label}" is required`);
    }

    return errors;
  }

  /** Whether an empty value should skip type-specific checks. */
  isEmptyAndOptional(value) {
    const isEmpty = value === undefined || value === null || value === '';
    return isEmpty && !this.required;
  }

  toJSON() {
    return this.definition;
  }
}

module.exports = BaseField;
