import { Controller, Get, Param, NotFoundException } from '@nestjs/common';
import { TechnicalRequirementsService } from '../services/technical-requirements.service';

@Controller('technical-requirements')
export class TechnicalRequirementsController {
  constructor(
    private readonly technicalRequirementsService: TechnicalRequirementsService
  ) {}

  @Get(':id')
  async findOne(@Param('id') id: string) {
    const requirement = await this.technicalRequirementsService.findOne(id);
    if (!requirement) {
      throw new NotFoundException('Technical requirement not found');
    }
    return requirement;
  }
}
