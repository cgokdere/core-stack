const { once } = require('node:events');
const path = require('node:path');
const { test: base, expect } = require('@playwright/test');
const { createApp } = require('../backend/src/app');
const { loadConfig } = require('../backend/src/config');
const { openDb } = require('../backend/src/db');
const { seedDatabase } = require('../backend/src/seed');

const test = base.extend({
  appUrl: [async ({}, use, workerInfo) => {
    const { startFrontend } = await import('../frontend/e2eServer.mjs');
    const config = loadConfig({
      AI_PROVIDER: 'mock',
      UPLOAD_DIR: path.join(workerInfo.project.outputDir, 'uploads'),
    });
    const db = openDb(':memory:');
    try {
      seedDatabase(db);
      const backend = createApp({ db, config }).listen(0, '127.0.0.1');
      try {
        await once(backend, 'listening');
        const frontend = await startFrontend(`http://127.0.0.1:${backend.address().port}`);
        try {
          await use(frontend.resolvedUrls.local[0]);
        } finally {
          await frontend.close();
        }
      } finally {
        if (backend.listening) {
          const closed = once(backend, 'close');
          backend.close();
          backend.closeAllConnections();
          await closed;
        }
      }
    } finally {
      db.close();
    }
  }, { scope: 'worker' }],
  baseURL: async ({ appUrl }, use) => { await use(appUrl); },
});

module.exports = { test, expect };
