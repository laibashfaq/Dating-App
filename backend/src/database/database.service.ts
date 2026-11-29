import { Injectable, OnModuleDestroy } from '@nestjs/common';
import { pool } from '../prisma/db';

// Wraps the database pool (verified TLS, see src/prisma/db.ts).
@Injectable()
export class DatabaseService implements OnModuleDestroy {
  async ping(): Promise<boolean> {
    try {
      await pool.query('select 1');
      return true;
    } catch {
      return false;
    }
  }

  async onModuleDestroy(): Promise<void> {
    await pool.end();
  }
}