import { Injectable, Logger } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from '../users/entity/users.entity';

@Injectable()
export class CleanupService {
  private readonly logger = new Logger(CleanupService.name);

  constructor(
    @InjectRepository(User)
    private usersRepository: Repository<User>,
  ) {}

  @Cron('0 * * * *')
  async deleteUnverifiedUsers() {
    const oneDayAgo = new Date();
    oneDayAgo.setDate(oneDayAgo.getDate() - 1);

    const result = await this.usersRepository
      .createQueryBuilder()
      .delete()
      .from(User)
      .where('is_email_verified = :verified', { verified: false })
      .andWhere('createdAt < :time', { time: oneDayAgo })
      .execute();

    this.logger.log(`${result.affected} unverified users deleted`);
  }
}
