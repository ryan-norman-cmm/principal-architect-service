/**
 * Repository interfaces for better dependency injection
 * Following NestJS best practices for interface-based programming
 */

/* eslint-disable @typescript-eslint/no-explicit-any */
export interface ITechnicalRequirementsRepository {
  create(entity: any): Promise<any>;
  findAll(projectId?: string): Promise<any[]>;
  findOne(id: string): Promise<any | null>;
  update(id: string, entity: any): Promise<any | null>;
  remove(id: string): Promise<any | null>;
  findByFeature(feature: string): Promise<any[]>;
  findByStatus(status: string): Promise<any[]>;
  findByPriority(priority: string): Promise<any[]>;
  findByRequirementStatus(requirementStatus: string): Promise<any[]>;
  findWithRisks(): Promise<any[]>;
  findWithOpenQuestions(): Promise<any[]>;
}

export interface IHealthService {
  isHealthy(key: string): Promise<any>;
  getConnectionInfo(): any;
}
/* eslint-enable @typescript-eslint/no-explicit-any */
