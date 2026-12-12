import pg from 'pg';
import { PGlite } from '@electric-sql/pglite';
import { buildApp, Db, purge, SCHEMA } from './app.js';

// Without DATABASE_URL an embedded PostgreSQL stores data in ./relay-data.
const db: Db = process.env.DATABASE_URL ? new pg.Pool({ connectionString: process.env.DATABASE_URL }) : (new PGlite('./relay-data') as unknown as Db);
for (const sql of SCHEMA) await db.query(sql);
const app = await buildApp(db);
setInterval(() => purge(db, Date.now()).catch(() => console.error('purge failed')), 60_000);
// Plain HTTP on loopback: a TLS-terminating proxy or tunnel must sit in front for remote use.
await app.listen({ host: '127.0.0.1', port: Number(process.env.PORT ?? 8080) });
console.log('relay ready');
