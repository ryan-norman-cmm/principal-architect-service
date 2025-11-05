import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Param,
  Body,
  HttpCode,
  HttpStatus,
  UsePipes,
} from '@nestjs/common';
import { InitiativeReleasesService } from '../services/initiative-releases.service';
import { InitiativeReleasesConfluencePublisherService } from '../services/initiative-releases-confluence-publisher.service';
import { CreateInitiativeReleaseDto } from '../dto/create-initiative-release.dto';
import { JsonSchemaValidationPipe } from '../../common/pipes/json-schema-validation.pipe';

@Controller('initiative-releases')
export class InitiativeReleasesController {
  constructor(
    private readonly initiativeReleasesService: InitiativeReleasesService,
    private readonly confluencePublisherService: InitiativeReleasesConfluencePublisherService
  ) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @UsePipes(new JsonSchemaValidationPipe())
  create(@Body() createDto: CreateInitiativeReleaseDto) {
    return this.initiativeReleasesService.create(createDto);
  }

  @Get()
  findAll() {
    return this.initiativeReleasesService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.initiativeReleasesService.findOne(id);
  }

  @Patch(':id')
  @UsePipes(new JsonSchemaValidationPipe())
  update(
    @Param('id') id: string,
    @Body() updateDto: Partial<CreateInitiativeReleaseDto>
  ) {
    return this.initiativeReleasesService.update(id, updateDto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id') id: string): Promise<void> {
    return this.initiativeReleasesService.remove(id);
  }

  @Post(':id/publish')
  @HttpCode(HttpStatus.OK)
  publish(@Param('id') id: string) {
    return this.confluencePublisherService.publish(id);
  }
}
