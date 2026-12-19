import path from 'node:path';

// Runs in every Jest worker before the test files load.
process.env.DATABASE_URL = `file:${path.join(__dirname, 'test.db').replace(/\\/g, '/')}`;
process.env.JWT_ACCESS_SECRET = 'test-access-secret-0123456789';
process.env.JWT_REFRESH_SECRET = 'test-refresh-secret-0123456789';
process.env.CORS_ORIGIN = 'http://localhost:5173';
process.env.NODE_ENV = 'test';
