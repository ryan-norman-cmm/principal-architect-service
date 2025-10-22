export class CreateInitiativeResourceDto {
  name!: string;
  description?: string;
  confluenceUrl?: string;
  jiraUrl?: string;
}

export class UpdateInitiativeResourceDto {
  name?: string;
  description?: string;
  confluenceUrl?: string;
  jiraUrl?: string;
}

export interface StoredInitiativeResource extends CreateInitiativeResourceDto {
  id: string;
  createdAt: Date;
  updatedAt: Date;
}
