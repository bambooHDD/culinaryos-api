import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  getHello(): string {
    return 'Hello Tester, this is the beginning of something new, stay tuned!';
  }
}
