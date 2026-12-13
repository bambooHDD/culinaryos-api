import { Controller, Get, Inject } from '@nestjs/common';
import {
  HealthCheck,
  HealthCheckService,
  HealthIndicatorService,
} from '@nestjs/terminus';
import { DRIZZLE } from '../db/drizzle.provider.js';
import { PostgresJsDatabase } from 'drizzle-orm/postgres-js';
import * as dbSchema from '../db/schema.js';
import { sql } from 'drizzle-orm';
import { Public } from '../auth/public.decorator.js';

@Public()
@Controller('health')
export class HealthController {
  constructor(
    private healthCheckService: HealthCheckService,
    private healthIndicatorService: HealthIndicatorService,
    @Inject(DRIZZLE) private readonly db: PostgresJsDatabase<typeof dbSchema>,
  ) {}

  @Get()
  @HealthCheck()
  check() {
    return this.healthCheckService.check([
      () =>
        this.healthIndicatorService.check('database').attempt(async () => {
          await this.db.execute(sql`select 1`);
        }),
    ]);
  }
}
