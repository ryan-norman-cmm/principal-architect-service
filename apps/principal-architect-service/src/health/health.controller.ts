import { Controller, Get } from '@nestjs/common';
import { HealthCheck, type HealthCheckService } from '@nestjs/terminus';
import type { DatabaseService } from '../database/database.service';

@Controller('health')
export class HealthController {
  constructor(
    private readonly health: HealthCheckService,
    private readonly database: DatabaseService
  ) {}

  @Get()
  @HealthCheck()
  check() {
    return this.health.check([() => this.database.isHealthy('database')]);
  }

  @Get('database')
  getDatabaseInfo() {
    return this.database.getConnectionInfo();
  }
}
