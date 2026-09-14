import { Module } from '@nestjs/common';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { AuthModule } from './auth/auth.module.js';
import { HouseholdsModule } from './households/households.module.js';
import { RecipesModule } from './recipes/recipes.module.js';
import { InventoryModule } from './inventory/inventory.module.js';
import { PlannerModule } from './planner/planner.module.js';
import { ShoppingModule } from './shopping/shopping.module.js';
import { SettingsModule } from './settings/settings.module.js';
import { StorageModule } from './storage/storage.module.js';
import { DbModule } from './db/db.module.js';

@Module({
  imports: [AuthModule, HouseholdsModule, RecipesModule, InventoryModule, PlannerModule, ShoppingModule, SettingsModule, StorageModule, DbModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
