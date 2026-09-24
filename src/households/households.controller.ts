import { Controller, Get, Post, Param, Body } from '@nestjs/common';
import { HouseholdsService } from './households.service.js';
import { CreateHouseholdDto } from './dto/create-household.dto.js';

@Controller('households')
export class HouseholdsController {
  constructor(private readonly householdsService: HouseholdsService) {}

  @Post()
  async createHousehold(@Body() dto: CreateHouseholdDto) {
    return await this.householdsService.create(dto);
  }

  @Get(':id')
  async getHousehold(@Param('id') id: string) {
    return await this.householdsService.findOne(id);
  }
}
