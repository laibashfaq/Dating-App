// Lists public tables, RLS state, and API role privileges. Prints no secrets.
const { pool } = require('../dist/prisma/db.js');

(async () => {
  const tables = await pool.query(
    "select tablename, rowsecurity from pg_tables where schemaname = 'public' order by tablename",
  );
  for (const t of tables.rows) {
    console.log(`${t.tablename.padEnd(20)} RLS: ${t.rowsecurity}`);
  }
  console.log(`Total tables: ${tables.rows.length}`);

  const grants = await pool.query(`
    select r.rolname as role, count(*)::int as tables
    from pg_class c
    join pg_namespace n on n.oid = c.relnamespace
    cross join (values ('anon'), ('authenticated')) as r(rolname)
    where n.nspname = 'public' and c.relkind = 'r'
      and has_table_privilege(r.rolname, c.oid, 'select')
    group by r.rolname
    order by r.rolname
  `);
  console.log('--- API roles with SELECT privilege on public tables ---');
  if (grants.rows.length === 0) {
    console.log('anon and authenticated: none');
  }
  for (const g of grants.rows) {
    console.log(`${g.role}: ${g.tables} tables`);
  }

  await pool.end();
})().catch((err) => {
  console.error('FAILED:', err.code || '', err.message);
  process.exit(1);
});