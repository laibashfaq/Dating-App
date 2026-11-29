import { Injectable, Logger, OnModuleDestroy } from '@nestjs/common';
import { pool } from '../prisma/db';

// Wraps the database pool (verified TLS, see src/prisma/db.ts).
@Injectable()
export class DatabaseService implements OnModuleDestroy {
  private readonly logger = new Logger(DatabaseService.name);

  async ping(): Promise<boolean> {
    try {
      await pool.query('select 1');
      return true;
    } catch (error) {
      const err = error as { code?: string; message?: string };
      // Log only the error code and message. Never log the connection string.
      this.logger.warn(`Database ping failed: ${err.code ?? ''} ${err.message ?? ''}`);
      return false;
    }
  }

  async onModuleDestroy(): Promise<void> {
    await pool.end();
  }
}