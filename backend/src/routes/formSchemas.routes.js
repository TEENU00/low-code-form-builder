const express = require('express');
const FormSchema = require('../models/FormSchema');
const asyncHandler = require('../utils/asyncHandler');

const router = express.Router();

// List all saved forms (summary only, no field defs) for the designer's "open form" screen
router.get(
  '/',
  asyncHandler(async (req, res) => {
    const forms = await FormSchema.find().select('name description status createdAt updatedAt').sort('-updatedAt');
    res.json(forms);
  })
);

router.post(
  '/',
  asyncHandler(async (req, res) => {
    const { name, description, fields, status } = req.body;
    const form = await FormSchema.create({ name, description, fields, status });
    res.status(201).json(form);
  })
);

router.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const form = await FormSchema.findById(req.params.id);
    if (!form) return res.status(404).json({ error: 'Form not found' });
    res.json(form);
  })
);

// Full replace of name/description/fields/status, used when the designer re-saves a form
router.put(
  '/:id',
  asyncHandler(async (req, res) => {
    const { name, description, fields, status } = req.body;
    const form = await FormSchema.findById(req.params.id);
    if (!form) return res.status(404).json({ error: 'Form not found' });

    if (name !== undefined) form.name = name;
    if (description !== undefined) form.description = description;
    if (fields !== undefined) form.fields = fields;
    if (status !== undefined) form.status = status;

    await form.save();
    res.json(form);
  })
);

router.delete(
  '/:id',
  asyncHandler(async (req, res) => {
    const form = await FormSchema.findByIdAndDelete(req.params.id);
    if (!form) return res.status(404).json({ error: 'Form not found' });
    res.status(204).send();
  })
);

module.exports = router;
