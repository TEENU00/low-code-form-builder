require('dotenv').config();
const connectDB = require('./config/db');
const createApp = require('./app');

const PORT = process.env.PORT || 4000;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/low_code_builder';

async function main() {
  await connectDB(MONGO_URI);
  console.log(`Connected to MongoDB at ${MONGO_URI}`);

  const app = createApp();
  app.listen(PORT, () => console.log(`low-code-builder backend listening on port ${PORT}`));
}

main().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
