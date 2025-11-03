import {
  type MigrationInterface,
  type QueryRunner,
  TableColumn,
} from 'typeorm';

export class AddConfluenceFieldsToProductRequirements1730673000000
  implements MigrationInterface
{
  public async up(queryRunner: QueryRunner): Promise<void> {
    // Add confluencePageUrl column
    await queryRunner.addColumn(
      'product_requirements',
      new TableColumn({
        name: 'confluencePageUrl',
        type: 'varchar',
        length: '500',
        isNullable: true,
      })
    );

    // Add confluenceSpaceKey column
    await queryRunner.addColumn(
      'product_requirements',
      new TableColumn({
        name: 'confluenceSpaceKey',
        type: 'varchar',
        length: '50',
        isNullable: true,
      })
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Remove confluenceSpaceKey column
    await queryRunner.dropColumn('product_requirements', 'confluenceSpaceKey');

    // Remove confluencePageUrl column
    await queryRunner.dropColumn('product_requirements', 'confluencePageUrl');
  }
}
