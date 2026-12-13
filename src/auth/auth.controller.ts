import { Controller, Get } from '@nestjs/common';
import { CurrentUser } from './current-user.decorator.js';
import type { AuthUser } from './jwt.strategy.js';

@Controller('auth')
export class AuthController {
  @Get('me')
  me(@CurrentUser() user: AuthUser) {
    return user;
  }
}
