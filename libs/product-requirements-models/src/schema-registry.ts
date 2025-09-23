import * as fs from 'fs';
import * as path from 'path';

export class ProductRequirementsSchemaRegistry {
  private static _instance: ProductRequirementsSchemaRegistry;
  private _schema: unknown;

  private constructor() {
    this.loadSchema();
  }

  public static getInstance(): ProductRequirementsSchemaRegistry {
    if (!ProductRequirementsSchemaRegistry._instance) {
      ProductRequirementsSchemaRegistry._instance =
        new ProductRequirementsSchemaRegistry();
    }
    return ProductRequirementsSchemaRegistry._instance;
  }

  private loadSchema(): void {
    const schemaPath = path.resolve(
      __dirname,
      '../config/product-requirements.schema.json'
    );
    try {
      const schemaContent = fs.readFileSync(schemaPath, 'utf8');
      this._schema = JSON.parse(schemaContent);
    } catch (error) {
      throw new Error(
        `Failed to load product requirements schema: ${
          error instanceof Error ? error.message : 'Unknown error'
        }`
      );
    }
  }

  public getSchema(): unknown {
    return this._schema;
  }

  public validateData(data: unknown): { isValid: boolean; errors?: string[] } {
    // Basic validation - could be enhanced with proper JSON schema validator
    const errors: string[] = [];

    if (typeof data !== 'object' || data === null) {
      errors.push('data must be an object');
      return { isValid: false, errors };
    }

    const dataObj = data as Record<string, unknown>;

    if (!dataObj['metadata']) {
      errors.push('metadata is required');
    }

    if (!dataObj['productDefinition']) {
      errors.push('productDefinition is required');
    }

    return {
      isValid: errors.length === 0,
      errors: errors.length > 0 ? errors : undefined,
    };
  }
}
