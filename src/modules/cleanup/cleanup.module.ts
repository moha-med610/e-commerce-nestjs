import { Module } from '@nestjs/common';
import { CleanupService } from './cleanup.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from '../users/entity/users.entity';

@Module({
  imports: [TypeOrmModule.forFeature([User])],
  providers: [CleanupService],
})
export class CleanupModule {}
