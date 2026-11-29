import { Controller, Get, ServiceUnavailableException } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';

// Returns only "ok" or "unavailable". Never returns details or data.
@Controller('health')
export class HealthController {
  constructor(private readonly database: DatabaseService) {}

  @Get('db')
  async checkDatabase(): Promise<{ status: string }> {
    const ok = await this.database.ping();
    if (!ok) {
      throw new ServiceUnavailableException({ status: 'unavailable' });
    }
    return { status: 'ok' };
  }
}