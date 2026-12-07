import {
  afterAll,
  beforeAll,
  beforeEach,
  inject
} from 'vitest';

import {
  closeDb,
  connectToDb,
  getDb
} from '../src/db/connect.js';

import {
  connectMongoose
} from '../src/db/mongoose.js';

import mongoose from '../src/db/mongoose.js';

import {
  initializeDatabase
} from '../src/db/initialize.js';

const connectionString = inject('MONGODB_TEST_URI');
const databaseName = 'kizuna-rail-test';

// The Express app and Mongo session store read these environment variables
// when the app module is imported by each test file.
process.env.MONGODB_URI = connectionString;
process.env.MONGODB_DB_NAME = databaseName;
process.env.SESSION_SECRET ||= 'vitest-session-secret';

beforeAll(async () => {
  await connectToDb({
    connectionString,
    databaseName
  });

  await connectMongoose({
    connectionString,
    databaseName
  });
});

beforeEach(async () => {
  const db = getDb();
  await db.dropDatabase();
  await initializeDatabase(db);
});

afterAll(async () => {
  await mongoose.disconnect();
  await closeDb();
});
