import { Global, Module } from '@nestjs/common';
import { WriteKeyGuard } from './write-key.guard.js';

@Global()
@Module({
  providers: [WriteKeyGuard],
  exports: [WriteKeyGuard],
})
export class AuthModule {}
