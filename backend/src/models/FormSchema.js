const mongoose = require('mongoose');
const { buildField, FIELD_TYPES } = require('../fields/fieldFactory');

const { Schema } = mongoose;

// Field definitions are heterogeneous (dropdown has `options`, number has
// `min`/`max`, ...). Keep the shared props typed and allow the rest through
// with `strict: false`, then let fieldFactory validate the full shape.
const FieldDefinitionSchema = new Schema(
  {
    key: { type: String, required: true, trim: true },
    type: { type: String, required: true, enum: Object.keys(FIELD_TYPES) },
    label: { type: String, required: true, trim: true },
    required: { type: Boolean, default: false },
  },
  { strict: false, _id: false }
);

const FormSchemaSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    fields: {
      type: [FieldDefinitionSchema],
      default: [],
      validate: {
        validator(fields) {
          const keys = fields.map((f) => f.key);
          return new Set(keys).size === keys.length;
        },
        message: 'Field keys must be unique within a form',
      },
    },
    status: { type: String, enum: ['draft', 'published'], default: 'draft' },
  },
  { timestamps: true }
);

// Fail fast if a field definition can't actually be instantiated
// (e.g. a dropdown with no options) rather than discovering it later
// when a submission tries to validate against it.
FormSchemaSchema.pre('validate', function assertFieldsBuildable(next) {
  try {
    for (const field of this.fields) {
      buildField(field.toObject ? field.toObject() : field);
    }
    next();
  } catch (err) {
    err.status = 400;
    next(err);
  }
});

module.exports = mongoose.model('FormSchema', FormSchemaSchema);
