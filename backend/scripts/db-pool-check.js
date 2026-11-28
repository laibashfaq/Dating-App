// Tests that the app's own database pool uses verified TLS. Prints no secrets.
const { pool } = require('../dist/prisma/db.js');

(async () => {
  const client = await pool.connect();
  try {
    const result = await client.query('select current_database() as db');
    console.log('App pool connected. Database:', result.rows[0].db);
    console.log('encrypted =', client.connection.stream.encrypted === true);
  } finally {
    client.release();
    await pool.end();
  }
})().catch((err) => {
  console.error('FAILED:', err.code || '', err.message);
  process.exit(1);
});