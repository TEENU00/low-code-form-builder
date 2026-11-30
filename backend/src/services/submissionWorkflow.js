const { buildFields } = require('../fields/fieldFactory');

// Draft -> Submitted -> Approved. A reviewer can also bounce a Submitted
// entry back to Draft for revision. Approved is terminal.
const ALLOWED_TRANSITIONS = {
  Draft: ['Submitted'],
  Submitted: ['Approved', 'Draft'],
  Approved: [],
};

function canTransition(from, to) {
  return (ALLOWED_TRANSITIONS[from] || []).includes(to);
}

/**
 * Drafts may be saved incomplete. Only require every `required` field to be
 * present once the submission is leaving Draft (i.e. moving to Submitted).
 */
function validateSubmissionData(formSchema, data, { enforceRequired }) {
  const fields = buildFields(formSchema.fields);
  const errors = [];

  for (const field of fields) {
    const value = data?.[field.key];
    if (!enforceRequired && field.required && (value === undefined || value === null || value === '')) {
      continue; // allowed to be incomplete while still a Draft
    }
    errors.push(...field.validate(value));
  }

  const knownKeys = new Set(fields.map((f) => f.key));
  for (const key of Object.keys(data || {})) {
    if (!knownKeys.has(key)) {
      errors.push(`"${key}" is not a field on this form`);
    }
  }

  return errors;
}

module.exports = { ALLOWED_TRANSITIONS, canTransition, validateSubmissionData };
