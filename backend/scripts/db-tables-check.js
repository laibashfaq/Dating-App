// Lists public tables and whether row-level security is on. Prints no secrets.
const { pool } = require('../dist/prisma/db.js');

(async () => {
  const { rows } = await pool.query(
    "select tablename, rowsecurity from pg_tables where schemaname = 'public' order by tablename",
  );
  for (const row of rows) {
    console.log(`${row.tablename.padEnd(20)} RLS: ${row.rowsecurity}`);
  }
  console.log(`Total tables: ${rows.length}`);
  await pool.end();
})().catch((err) => {
  console.error('FAILED:', err.code || '', err.message);
  process.exit(1);
});