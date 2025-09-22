import { Controller, Get } from '@nestjs/common';
// eslint-disable-next-line @typescript-eslint/consistent-type-imports
import {
  HealthCheck,
  HealthCheckService,
  type HealthIndicatorResult,
} from '@nestjs/terminus';

@Controller('health')
export class HealthController {
  constructor(private readonly health: HealthCheckService) {}

  @Get()
  @HealthCheck()
  check() {
    return this.health.check([
      (): Promise<HealthIndicatorResult> =>
        Promise.resolve({ app: { status: 'up' } }),
    ]);
  }

  @Get('database')
  @HealthCheck()
  checkDatabase() {
    return this.health.check([
      (): Promise<HealthIndicatorResult> =>
        Promise.resolve({
          database: {
            status: 'up',
            storage: 'file-based',
            path: 'tmp/technical-requirements.json',
          },
        }),
    ]);
  }
}
