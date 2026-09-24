import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { DRIZZLE } from '../db/drizzle.provider.js';
import { PostgresJsDatabase } from 'drizzle-orm/postgres-js';
import * as dbSchema from '../db/schema.js';
import { CreateHouseholdDto } from './dto/create-household.dto.js';

@Injectable()
export class HouseholdsService {
  constructor(
    @Inject(DRIZZLE) private readonly db: PostgresJsDatabase<typeof dbSchema>,
  ) {}

  async create(dto: CreateHouseholdDto) {
    const result = await this.db
      .insert(dbSchema.households)
      .values({
        name: dto.name,
      })
      .returning();
    return result[0];
  }

  async findOne(id: string) {
    const household = await this.db.query.households.findFirst({
      where: (household, { eq }) => eq(household.id, id),
    });
    if (!household) {
      throw new NotFoundException(`Household with id ${id} not found`);
    }
    return household;
  }
}
