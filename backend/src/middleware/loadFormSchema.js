const FormSchema = require('../models/FormSchema');
const asyncHandler = require('../utils/asyncHandler');

/** Loads the FormSchema named by :formId and attaches it as req.formSchema. */
const loadFormSchema = asyncHandler(async (req, res, next) => {
  const form = await FormSchema.findById(req.params.formId);
  if (!form) return res.status(404).json({ error: 'Form not found' });
  req.formSchema = form;
  next();
});

module.exports = loadFormSchema;
