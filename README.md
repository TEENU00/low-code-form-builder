# Low-Code Form & Workflow Builder

Drag-and-drop form designer (Angular) backed by a schema-driven Express API:
save a form once, and the backend generates its add/view/update/delete
endpoints and validation from that saved schema — no per-form code. Includes
a Draft → Submitted → Approved workflow and an LLM-assisted "describe your
form in English" schema generator (via a local Ollama model).

## How it fits together

1. The **designer** (`frontend/`) lets you drag field types onto a canvas,
   edit their properties, and save the result as a `FormSchema` document.
2. The **backend** (`backend/`) reads that schema and, from the *same* four
   route handlers, serves CRUD for every form's submissions — the schema's
   field definitions (via the `BaseField` class hierarchy) drive validation.
3. Submissions move through **Draft → Submitted → Approved**: drafts can be
   incomplete, but every `required` field must be valid before a submission
   can leave Draft, and an Approved submission is locked.
4. **`POST /api/generate-schema`** turns a plain-English description into a
   schema via a local Ollama model, with a keyword-based fallback generator
   if Ollama isn't reachable (so the endpoint — and the demo — never hard-fails).

## Project structure

```
backend/
  src/fields/        BaseField, TextField, NumberField, DateField, DropdownField
  src/models/         FormSchema, Submission (Mongoose)
  src/routes/         form schema CRUD, dynamic submission CRUD, schema generation
  src/services/       submission workflow state machine, Ollama integration
  tests/              Jest + Supertest (real mongod via mongodb-memory-server)
frontend/
  src/app/pages/      form-list, form-designer (drag/drop), form-runtime, submissions
  src/app/core/       models, HTTP services, field-type registry
```

## Running it locally

```bash
# Backend
cd backend
npm install
cp .env.example .env   # set MONGO_URI; OLLAMA_* only needed for real LLM generation
npm start               # http://localhost:4000

# Frontend (separate terminal)
cd frontend
npm install
npm start                # http://localhost:4200
```

The frontend's API base URL is set in `frontend/src/app/core/api-config.ts`.

## Testing

```bash
cd backend && npm test     # Jest + Supertest, field validation + full CRUD/workflow/LLM-fallback
cd frontend && npm test    # Vitest, via Angular CLI
```
