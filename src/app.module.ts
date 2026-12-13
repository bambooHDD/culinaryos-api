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

const emptyToUndefined = (v: unknown) => (v === '' ? undefined : v);

const envSchema = z.object({
  NODE_ENV: z.preprocess(
    emptyToUndefined,
    z.enum(['development', 'production', 'test']).default('development'),
  ),
  PORT: z.preprocess(
    emptyToUndefined,
    z.coerce.number().int().positive().default(3000),
  ),
  DATABASE_URL: z.url('Not an URL'),
  AUTHENTIK_ISSUER: z.url('Not an URL'),
  AUTHENTIK_AUDIENCE: z
    .string('Not a string')
    .min(1, 'To short')
    .max(255, 'To long'),
  AUTHENTIK_JWKS_URI: z.url('Not an URL'),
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
