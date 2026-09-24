import { Module } from '@nestjs/common';
import { TerminusModule } from '@nestjs/terminus';
import { HealthController } from './health.controller.js';
import { DbModule } from '../db/db.module.js';

@Module({
  imports: [TerminusModule, DbModule],
  controllers: [HealthController],
})
export class HealthModule {}
