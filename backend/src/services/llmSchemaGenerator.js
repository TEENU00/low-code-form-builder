const { buildField } = require('../fields/fieldFactory');

const OLLAMA_BASE_URL = process.env.OLLAMA_BASE_URL || 'http://localhost:11434';
const OLLAMA_MODEL = process.env.OLLAMA_MODEL || 'llama3';

const SYSTEM_PROMPT = `You design web form schemas. Given a plain-English description of a form, \
respond with ONLY a JSON object (no prose, no markdown fences) shaped exactly like this:

{
  "name": "Short form title",
  "description": "One sentence summary",
  "fields": [
    { "key": "camelCaseKey", "type": "text", "label": "Human label", "required": true },
    { "key": "age", "type": "number", "label": "Age", "required": false, "min": 0 },
    { "key": "dueDate", "type": "date", "label": "Due date", "required": false },
    { "key": "priority", "type": "dropdown", "label": "Priority", "required": true,
      "options": [{ "label": "Low", "value": "low" }, { "label": "High", "value": "high" }] }
  ]
}

Rules:
- "type" must be exactly one of: "text", "number", "date", "dropdown".
- Every "key" must be unique, camelCase, and contain no spaces.
- A "dropdown" field MUST include a non-empty "options" array of { "label", "value" }.
- Infer which fields are "required" from the description; default to false if unsure.
- Output valid JSON and nothing else.`;

/** Pulls the first {...} JSON object out of a string, tolerating stray prose or code fences. */
function extractJson(text) {
  const start = text.indexOf('{');
  const end = text.lastIndexOf('}');
  if (start === -1 || end === -1 || end < start) {
    throw new Error('No JSON object found in LLM response');
  }
  return JSON.parse(text.slice(start, end + 1));
}

async function callOllama(description) {
  const res = await fetch(`${OLLAMA_BASE_URL}/api/generate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: OLLAMA_MODEL,
      system: SYSTEM_PROMPT,
      prompt: description,
      stream: false,
      format: 'json',
    }),
  });

  if (!res.ok) {
    throw new Error(`Ollama returned HTTP ${res.status}`);
  }

  const body = await res.json();
  return extractJson(body.response || '');
}

// Keyword-based generator used only when Ollama can't be reached, so the
// endpoint stays usable (e.g. in this sandboxed demo environment) instead
// of hard-failing. It's intentionally simple, not a model.
function heuristicSchema(description) {
  const text = description.toLowerCase();
  const fields = [];
  const add = (key, type, label, extra = {}) => fields.push({ key, type, label, required: false, ...extra });

  if (/\bname\b/.test(text)) add('fullName', 'text', 'Full name', { required: true });
  if (/\be-?mail\b/.test(text)) add('email', 'text', 'Email', { required: true, pattern: '^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$' });
  if (/\bphone\b/.test(text)) add('phone', 'text', 'Phone number');
  if (/\bage\b/.test(text)) add('age', 'number', 'Age', { min: 0, integerOnly: true });
  if (/\b(amount|price|cost|budget)\b/.test(text)) add('amount', 'number', 'Amount', { min: 0 });
  if (/\b(date|deadline|due)\b/.test(text)) add('date', 'date', 'Date');
  if (/\b(priority|severity)\b/.test(text)) {
    add('priority', 'dropdown', 'Priority', {
      required: true,
      options: [
        { label: 'Low', value: 'low' },
        { label: 'Medium', value: 'medium' },
        { label: 'High', value: 'high' },
      ],
    });
  }
  if (/\b(description|comment|note|details)\b/.test(text)) add('details', 'text', 'Details');

  if (fields.length === 0) {
    add('details', 'text', 'Details', { required: true });
  }

  return {
    name: description.slice(0, 60),
    description: `Heuristically generated from: "${description}"`,
    fields,
  };
}

/** Drops/repairs anything fieldFactory can't actually build instead of failing the whole request. */
function sanitizeSchema(schema) {
  const seenKeys = new Set();
  const fields = [];

  for (const raw of Array.isArray(schema.fields) ? schema.fields : []) {
    let key = raw && raw.key;
    if (!key || seenKeys.has(key)) key = `field${fields.length + 1}`;
    const candidate = { ...raw, key };
    try {
      buildField(candidate); // throws if the type/shape is invalid
      seenKeys.add(key);
      fields.push(candidate);
    } catch {
      // skip unusable field definitions silently
    }
  }

  return {
    name: schema.name || 'Generated form',
    description: schema.description || '',
    fields,
  };
}

async function generateSchemaFromDescription(description) {
  try {
    const raw = await callOllama(description);
    return { schema: sanitizeSchema(raw), generatedBy: `ollama:${OLLAMA_MODEL}` };
  } catch (err) {
    return { schema: sanitizeSchema(heuristicSchema(description)), generatedBy: 'fallback-heuristic', fallbackReason: err.message };
  }
}

module.exports = { generateSchemaFromDescription };
