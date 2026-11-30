const express = require('express');
const cors = require('cors');
const { notFound, errorHandler } = require('./middleware/errorHandler');
const formSchemasRoutes = require('./routes/formSchemas.routes');
const submissionsRoutes = require('./routes/submissions.routes');
const generateRoutes = require('./routes/generate.routes');

function createApp() {
  const app = express();

  app.use(cors());
  app.use(express.json());

  app.get('/health', (req, res) => res.json({ ok: true }));

  app.use('/api/forms/:formId/submissions', submissionsRoutes);
  app.use('/api/forms', formSchemasRoutes);
  app.use('/api/generate-schema', generateRoutes);

  app.use(notFound);
  app.use(errorHandler);

  return app;
}

module.exports = createApp;
