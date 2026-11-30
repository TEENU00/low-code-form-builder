const express = require('express');
const asyncHandler = require('../utils/asyncHandler');
const { generateSchemaFromDescription } = require('../services/llmSchemaGenerator');

const router = express.Router();

router.post(
  '/',
  asyncHandler(async (req, res) => {
    const { description } = req.body;
    if (!description || !description.trim()) {
      return res.status(400).json({ error: '"description" is required' });
    }

    const result = await generateSchemaFromDescription(description.trim());
    res.json(result);
  })
);

module.exports = router;
