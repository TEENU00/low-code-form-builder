const express = require('express');
const Submission = require('../models/Submission');
const loadFormSchema = require('../middleware/loadFormSchema');
const asyncHandler = require('../utils/asyncHandler');
const { canTransition, validateSubmissionData } = require('../services/submissionWorkflow');

// Mounted at /api/forms/:formId/submissions — these four handlers are the
// generic "add, view, update, delete" endpoints the task asks for: the same
// code serves every form, driven entirely by the FormSchema loaded above.
const router = express.Router({ mergeParams: true });

router.use(loadFormSchema);

// Add
router.post(
  '/',
  asyncHandler(async (req, res) => {
    const data = req.body.data || {};
    const errors = validateSubmissionData(req.formSchema, data, { enforceRequired: false });
    if (errors.length) return res.status(400).json({ errors });

    const submission = await Submission.create({
      formId: req.formSchema._id,
      data,
      status: 'Draft',
      statusHistory: [{ to: 'Draft' }],
    });
    res.status(201).json(submission);
  })
);

// View (list)
router.get(
  '/',
  asyncHandler(async (req, res) => {
    const filter = { formId: req.formSchema._id };
    if (req.query.status) filter.status = req.query.status;
    const submissions = await Submission.find(filter).sort('-createdAt');
    res.json(submissions);
  })
);

// View (single)
router.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const submission = await Submission.findOne({ _id: req.params.id, formId: req.formSchema._id });
    if (!submission) return res.status(404).json({ error: 'Submission not found' });
    res.json(submission);
  })
);

// Update
router.put(
  '/:id',
  asyncHandler(async (req, res) => {
    const submission = await Submission.findOne({ _id: req.params.id, formId: req.formSchema._id });
    if (!submission) return res.status(404).json({ error: 'Submission not found' });
    if (submission.status === 'Approved') {
      return res.status(409).json({ error: 'An approved submission cannot be edited' });
    }

    const data = req.body.data || {};
    const enforceRequired = submission.status !== 'Draft';
    const errors = validateSubmissionData(req.formSchema, data, { enforceRequired });
    if (errors.length) return res.status(400).json({ errors });

    submission.data = data;
    await submission.save();
    res.json(submission);
  })
);

// Delete
router.delete(
  '/:id',
  asyncHandler(async (req, res) => {
    const submission = await Submission.findOneAndDelete({ _id: req.params.id, formId: req.formSchema._id });
    if (!submission) return res.status(404).json({ error: 'Submission not found' });
    res.status(204).send();
  })
);

// Status transition: Draft -> Submitted -> Approved (or Submitted -> Draft)
router.patch(
  '/:id/status',
  asyncHandler(async (req, res) => {
    const { status: to } = req.body;
    const submission = await Submission.findOne({ _id: req.params.id, formId: req.formSchema._id });
    if (!submission) return res.status(404).json({ error: 'Submission not found' });

    if (!canTransition(submission.status, to)) {
      return res.status(409).json({ error: `Cannot move a submission from "${submission.status}" to "${to}"` });
    }

    if (to === 'Submitted') {
      const errors = validateSubmissionData(req.formSchema, submission.data, { enforceRequired: true });
      if (errors.length) return res.status(400).json({ errors });
    }

    submission.statusHistory.push({ from: submission.status, to });
    submission.status = to;
    await submission.save();
    res.json(submission);
  })
);

module.exports = router;
