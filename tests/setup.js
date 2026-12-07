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

// app.js creates the session store when the test modules are imported.
// Point it to the in-memory MongoDB instance before those imports happen.
process.env.MONGODB_URI = connectionString;
process.env.MONGODB_DB_NAME = databaseName;
process.env.SESSION_SECRET = process.env.SESSION_SECRET || 'test-session-secret';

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
