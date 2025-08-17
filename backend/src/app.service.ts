import { Injectable, OnModuleInit } from '@nestjs/common';
import { UsersService } from './users/users.service';

@Injectable()
export class AppService implements OnModuleInit {
  constructor(private readonly usersService: UsersService) {}

  async onModuleInit() {
    // Create SuperAdmin user on startup if it doesn't exist
    await this.usersService.createSuperAdmin();
  }

  getHello(): string {
    return 'ISP Billing Management System API is running!';
  }
}
