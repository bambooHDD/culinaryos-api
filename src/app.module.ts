import { Module } from '@nestjs/common';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { AuthModule } from './auth/auth.module.js';
import { ConfigModule } from '@nestjs/config';
import { HouseholdsModule } from './households/households.module.js';
import { RecipesModule } from './recipes/recipes.module.js';
import { InventoryModule } from './inventory/inventory.module.js';
import { PlannerModule } from './planner/planner.module.js';
import { ShoppingModule } from './shopping/shopping.module.js';
import { SettingsModule } from './settings/settings.module.js';
import { StorageModule } from './storage/storage.module.js';
import { DbModule } from './db/db.module.js';
import { z } from 'zod';
import { HealthModule } from './health/health.module.js';

const emtpyToUndefined = (v: unknown) => (v === '' ? undefined : v);

const envSchema = z.object({
  NODE_ENV: z.preprocess(
    emtpyToUndefined,
    z.enum(['development', 'production', 'test']).default('development'),
  ),
  PORT: z.preprocess(
    emtpyToUndefined,
    z.coerce.number().int().positive().default(3000),
  ),
  DATABASE_URL: z.string().url(),
});

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      cache: true,
      validationSchema: envSchema,
    }),
    HealthModule,
    AuthModule,
    HouseholdsModule,
    RecipesModule,
    InventoryModule,
    PlannerModule,
    ShoppingModule,
    SettingsModule,
    StorageModule,
    DbModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
