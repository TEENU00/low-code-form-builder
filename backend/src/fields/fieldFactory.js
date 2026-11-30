const TextField = require('./TextField');
const NumberField = require('./NumberField');
const DateField = require('./DateField');
const DropdownField = require('./DropdownField');

const FIELD_TYPES = {
  [TextField.typeName]: TextField,
  [NumberField.typeName]: NumberField,
  [DateField.typeName]: DateField,
  [DropdownField.typeName]: DropdownField,
};

/** @param {object} definition raw field definition from a FormSchema document */
function buildField(definition) {
  const FieldClass = FIELD_TYPES[definition.type];
  if (!FieldClass) {
    throw new Error(`Unknown field type "${definition.type}" for field "${definition.key}"`);
  }
  return new FieldClass(definition);
}

/** @param {object[]} definitions field definitions array from a FormSchema document */
function buildFields(definitions = []) {
  return definitions.map(buildField);
}

module.exports = { buildField, buildFields, FIELD_TYPES };
