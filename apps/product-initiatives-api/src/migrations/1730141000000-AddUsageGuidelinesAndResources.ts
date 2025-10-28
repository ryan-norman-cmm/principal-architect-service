import {
  type MigrationInterface,
  type QueryRunner,
  TableColumn,
} from 'typeorm';

export class AddUsageGuidelinesAndResources1730141000000
  implements MigrationInterface
{
  public async up(queryRunner: QueryRunner): Promise<void> {
    // Add usageGuidelines column
    await queryRunner.addColumn(
      'technology_selections',
      new TableColumn({
        name: 'usageGuidelines',
        type: 'text',
        isNullable: true,
      })
    );

    // Add resources column
    await queryRunner.addColumn(
      'technology_selections',
      new TableColumn({
        name: 'resources',
        type: 'text',
        isNullable: true,
      })
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Remove resources column
    await queryRunner.dropColumn('technology_selections', 'resources');

    // Remove usageGuidelines column
    await queryRunner.dropColumn('technology_selections', 'usageGuidelines');
  }
}
