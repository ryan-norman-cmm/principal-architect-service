import { Controller, Get } from '@nestjs/common';
import { HealthCheck, type HealthCheckService } from '@nestjs/terminus';

@Controller('health')
export class HealthController {
  constructor(private readonly health: HealthCheckService) {}

  @Get()
  @HealthCheck()
  check() {
    return this.health.check([
      () => Promise.resolve({ status: 'ok', message: 'Service is healthy' }),
    ]);
  }
}
