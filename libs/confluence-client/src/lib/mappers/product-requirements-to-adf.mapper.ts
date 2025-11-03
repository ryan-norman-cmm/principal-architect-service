/**
 * Product Requirements to ADF Mapper
 *
 * Transforms Product Requirements documents into Atlassian Document Format for Confluence export.
 * Maps comprehensive product requirements template to ADF structure.
 */

import type { ProductRequirementsDocument } from '@product-initiatives-api/product-requirements-models';
import { ADFBuilder } from '../adf/adf.builder';
import { ADFValidator } from '../adf/adf.validator';
import type { ADFDoc } from '../adf/types';

/**
 * Maps Product Requirements documents to ADF format
 */
export class ProductRequirementsToADFMapper {
  private validator = new ADFValidator();

  /**
   * Map Product Requirements to ADF document
   */
  mapToADF(requirements: ProductRequirementsDocument): ADFDoc {
    const builder = new ADFBuilder();

    // Title and metadata header
    builder.heading(1, h => h.text(requirements.project_metadata.project_name));

    // Two-column layout: Metadata and TOC
    builder.layoutSection(section => {
      // Left column: Metadata (66%)
      section.column(col => {
        this.addMetadataTable(requirements, col);
      }, 66.66);

      // Right column: Table of contents (33%)
      section.column(col => {
        col.panel('info', p => {
          p.paragraph(b => b.bold('On This Page'));
        });
        col.tableOfContents();
      }, 33.33);
    });

    // Summary Section
    this.addSummarySection(requirements, builder);

    // Missing Requirements Section
    this.addMissingRequirementsSection(requirements, builder);

    // Problem & Solution Section
    this.addProblemSolutionSection(requirements, builder);

    // Users & Stakeholders Section
    this.addUsersStakeholdersSection(requirements, builder);

    // Access & Permissions Section
    this.addAccessPermissionsSection(requirements, builder);

    // UI Requirements Section
    this.addUIRequirementsSection(requirements, builder);

    // Workflows & Processes Section
    this.addWorkflowsSection(requirements, builder);

    // Services & Integration Points Section
    this.addServicesIntegrationsSection(requirements, builder);

    // Requirements Priority Section
    this.addRequirementsPrioritySection(requirements, builder);

    // Risks & Dependencies Section
    this.addRisksDependenciesSection(requirements, builder);

    // Appendix Section
    this.addAppendixSection(requirements, builder);

    const doc = builder.build();

    // Validate the generated ADF
    const validationResult = this.validator.validate(doc);
    if (!validationResult.valid) {
      // Validation failed - consider logging this in production
      // The validator will have captured the errors
    }

    return doc;
  }

  /**
   * Add metadata table to builder
   */
  private addMetadataTable(
    requirements: ProductRequirementsDocument,
    builder: ADFBuilder
  ): void {
    const metadata = requirements.project_metadata;

    builder.table(t => {
      t.row(r => {
        r.header('Project Name');
        r.cell(metadata.project_name);
      });

      t.row(r => {
        r.header('Version');
        r.cell(metadata.document_version);
      });

      if (metadata.author) {
        t.row(r => {
          r.header('Author');
          r.cell(metadata.author);
        });
      }

      if (metadata.project_status) {
        t.row(r => {
          r.header('Status');
          r.cell(p => {
            p.status(
              metadata.project_status as string,
              this.getStatusColor(metadata.project_status)
            );
          });
        });
      }

      t.row(r => {
        r.header('Created');
        r.cell(metadata.created_date || 'Not specified');
      });

      if (metadata.last_modified) {
        t.row(r => {
          r.header('Last Modified');
          r.cell(metadata.last_modified);
        });
      }

      if (metadata.stakeholders && metadata.stakeholders.length > 0) {
        t.row(r => {
          r.header('Stakeholders');
          r.cell(metadata.stakeholders.join(', '));
        });
      }
    });
  }

  /**
   * Add summary section
   */
  private addSummarySection(
    requirements: ProductRequirementsDocument,
    builder: ADFBuilder
  ): void {
    builder.heading(2, h => h.text('Summary'));

    builder.paragraph(p =>
      p.text(
        "Section Instructions: Provide a quick snapshot of the initiative's scale and moving parts before diving into details."
      )
    );

    const users = requirements.users_and_stakeholders;
    const { workflows } = requirements;
    const services = requirements.services_integrations;

    builder.bulletList(list => {
      list.item(i =>
        i.paragraph(p => {
          p.bold('User Roles: ');
          p.text(`${users.roles?.length || 0} roles identified`);
        })
      );

      list.item(i =>
        i.paragraph(p => {
          p.bold('UI Screens/Components: ');
          p.text(
            `${
              requirements.ui_requirements.pages_screens?.length || 0
            } screens/components`
          );
        })
      );

      list.item(i =>
        i.paragraph(p => {
          p.bold('Key Workflows: ');
          p.text(`${workflows.length} workflows defined`);
        })
      );

      list.item(i =>
        i.paragraph(p => {
          p.bold('Internal Services: ');
          p.text(`${services.internal_services?.length || 0} services`);
        })
      );

      list.item(i =>
        i.paragraph(p => {
          p.bold('External Integrations: ');
          p.text(`${services.external_services?.length || 0} partners/vendors`);
        })
      );
    });
  }

  /**
   * Add missing requirements section
   */
  private addMissingRequirementsSection(
    requirements: ProductRequirementsDocument,
    builder: ADFBuilder
  ): void {
    builder.heading(2, h => h.text('Missing Requirements'));

    builder.paragraph(p =>
      p.text(
        'Section Instructions: List all requirements that are missing to fully complete template, frame each as a question to be answered by a product manager.'
      )
    );

    const openItems = requirements.requirement_open_items || [];
    const pendingItems = openItems.filter(
      item => item.status === 'pending' || item.status === 'blocked'
    );

    if (pendingItems.length === 0) {
      builder.panel('success', p => {
        p.paragraph(b => b.text('✓ All requirements have been documented'));
      });
      return;
    }

    builder.table(t => {
      t.row(r => {
        r.header('Missing Requirement');
        r.header('Answer');
        r.header('Answered By');
        r.header('Answered On');
      });

      pendingItems.forEach(item => {
        t.row(r => {
          r.cell(item.open_item);
          r.cell(item.answer || '');
          r.cell(item.answered_by || '');
          r.cell(item.answered_on || '');
        });
      });
    });
  }

  /**
   * Add problem & solution section
   */
  private addProblemSolutionSection(
    requirements: ProductRequirementsDocument,
    builder: ADFBuilder
  ): void {
    builder.heading(2, h => h.text('Problem & Solution'));

    const problem = requirements.problem_and_solution;

    // Problem Statement
    builder.heading(3, h => h.text('Problem Statement'));
    builder.paragraph(p =>
      p.text(problem.problem_statement || 'Not specified')
    );

    // Solution Overview
    builder.heading(3, h => h.text('Solution Overview'));
    builder.paragraph(p =>
      p.text(problem.proposed_solution || 'Not specified')
    );

    // Assumptions
    if (
      requirements.feature_summary.assumptions &&
      requirements.feature_summary.assumptions.length > 0
    ) {
      builder.heading(3, h => h.text('Assumptions'));
      builder.bulletList(list => {
        requirements.feature_summary.assumptions?.forEach(assumption => {
          list.item(i => i.paragraph(p => p.text(assumption)));
        });
      });
    }

    // Success Metrics
    if (
      requirements.feature_summary.success_metrics &&
      requirements.feature_summary.success_metrics.length > 0
    ) {
      builder.heading(3, h => h.text('Success Metrics'));
      builder.table(t => {
        t.row(r => {
          r.header('Success Indicator');
          r.header('Leading Indicators');
          r.header('Lagging Indicators');
        });

        requirements.feature_summary.success_metrics?.forEach(metric => {
          t.row(r => {
            r.cell(metric.metric_name);
            r.cell(
              metric.metric_type === 'leading'
                ? metric.metric_name
                : 'Not specified'
            );
            r.cell(
              metric.metric_type === 'lagging'
                ? metric.metric_name
                : 'Not specified'
            );
          });
        });
      });
    }
  }

  /**
   * Add users & stakeholders section
   */
  private addUsersStakeholdersSection(
    requirements: ProductRequirementsDocument,
    builder: ADFBuilder
  ): void {
    builder.heading(2, h => h.text('Users & Stakeholders'));

    const users = requirements.users_and_stakeholders;

    if (users.roles && users.roles.length > 0) {
      builder.heading(3, h => h.text('User Roles & Goals'));
      builder.table(t => {
        t.row(r => {
          r.header('User Type');
          r.header('What They Need To Do');
          r.header('Current Users');
          r.header('Future Users');
          r.header('Frequency');
          r.header('Network Category');
        });

        users.roles.forEach(role => {
          t.row(r => {
            r.cell(role.user_type);
            r.cell(role.needs_to_do || 'Not specified');
            r.cell(role.current_user_count?.toString() || 'Not specified');
            r.cell(role.future_user_count?.toString() || 'Not specified');
            r.cell(role.usage_frequency || 'Not specified');
            r.cell(role.network_category || 'Not specified');
          });
        });
      });
    }
  }

  /**
   * Add access & permissions section
   */
  private addAccessPermissionsSection(
    requirements: ProductRequirementsDocument,
    builder: ADFBuilder
  ): void {
    builder.heading(2, h => h.text('Access & Permissions'));

    const permissions = requirements.access_permissions;

    if (permissions.roles && permissions.roles.length > 0) {
      builder.heading(3, h => h.text('User Access Matrix'));
      builder.table(t => {
        t.row(r => {
          r.header('User Type');
          r.header('Can Do');
          r.header('Cannot Do');
        });

        permissions.roles.forEach(role => {
          const canDo =
            role.permissions?.map(p => p.actions.join(', ')).join('; ') ||
            'Not specified';
          const cannotDo = role.restrictions?.join('; ') || 'Not specified';

          t.row(r => {
            r.cell(role.role_name);
            r.cell(canDo);
            r.cell(cannotDo);
          });
        });
      });
    }
  }

  /**
   * Add UI requirements section
   */
  private addUIRequirementsSection(
    requirements: ProductRequirementsDocument,
    builder: ADFBuilder
  ): void {
    builder.heading(2, h => h.text('User Interface Requirements'));

    const ui = requirements.ui_requirements;

    if (ui.pages_screens && ui.pages_screens.length > 0) {
      builder.heading(3, h => h.text('Screen Inventory'));
      builder.table(t => {
        t.row(r => {
          r.header('Screen Name');
          r.header('Type');
          r.header('Purpose');
          r.header('Users');
        });

        ui.pages_screens.forEach(screen => {
          t.row(r => {
            r.cell(screen.page_name);
            r.cell('Screen'); // Could be enhanced to detect component vs screen
            r.cell(screen.purpose || 'Not specified');
            r.cell(screen.user_roles?.join(', ') || 'All users');
          });
        });
      });
    }
  }

  /**
   * Add workflows & processes section
   */
  private addWorkflowsSection(
    requirements: ProductRequirementsDocument,
    builder: ADFBuilder
  ): void {
    builder.heading(2, h => h.text('Workflows & Processes'));

    const { workflows } = requirements;

    if (workflows && workflows.length > 0) {
      builder.heading(3, h => h.text('Workflow Definitions'));
      builder.table(t => {
        t.row(r => {
          r.header('Workflow Name');
          r.header('Frequency');
          r.header('Volume');
          r.header('Starting Point');
          r.header('Success Endpoint');
        });

        workflows.forEach(workflow => {
          t.row(r => {
            r.cell(workflow.name);
            r.cell(workflow.frequency?.toString() || 'Not specified');
            r.cell(workflow.volume?.toString() || 'Not specified');
            r.cell(workflow.starting_point || 'Not specified');
            r.cell(workflow.success_endpoint || 'Not specified');
          });
        });
      });

      // Workflow Steps Detail
      builder.heading(3, h => h.text('Workflow Steps Detail'));
      workflows.forEach((workflow, index) => {
        builder.heading(4, h =>
          h.text(`Workflow #${index + 1}: ${workflow.name}`)
        );

        if (workflow.steps && workflow.steps.length > 0) {
          builder.table(t => {
            t.row(r => {
              r.header('Step');
              r.header('Action');
              r.header('Who Does This');
            });

            workflow.steps.forEach(step => {
              t.row(r => {
                r.cell(step.step_number.toString());
                r.cell(step.action);
                r.cell(step.actor || 'Not specified');
              });
            });
          });
        } else {
          builder.paragraph(p => p.text('No steps defined yet'));
        }
      });
    }
  }

  /**
   * Add services & integrations section
   */
  private addServicesIntegrationsSection(
    requirements: ProductRequirementsDocument,
    builder: ADFBuilder
  ): void {
    builder.heading(2, h => h.text('Services & Integration Points'));

    const services = requirements.services_integrations;

    // Internal Services
    if (services.internal_services && services.internal_services.length > 0) {
      builder.heading(3, h => h.text('CMM Service Dependencies'));
      builder.table(t => {
        t.row(r => {
          r.header('Service');
          r.header('What We Need From Them');
          r.header('Actions We Ask Them To Do');
        });

        services.internal_services.forEach(service => {
          t.row(r => {
            r.cell(service.service_name);
            r.cell(service.data_exchanged?.join(', ') || 'Not specified');
            r.cell(service.purpose || 'Not specified');
          });
        });
      });
    }

    // External Partners
    if (services.external_services && services.external_services.length > 0) {
      builder.heading(3, h => h.text('External Partners & Systems'));
      builder.table(t => {
        t.row(r => {
          r.header('Partner');
          r.header('What We Send Them');
          r.header('What They Send Us');
          r.header('Workflow Blocked if Unavailable?');
          r.header('How we send data');
          r.header('How we consume data');
        });

        services.external_services.forEach(service => {
          t.row(r => {
            r.cell(service.service_name);
            r.cell('Not specified');
            r.cell('Not specified');
            r.cell('Not specified');
            r.cell(service.integration_method || 'Not specified');
            r.cell(service.integration_method || 'Not specified');
          });
        });
      });
    }
  }

  /**
   * Add requirements priority section
   */
  private addRequirementsPrioritySection(
    requirements: ProductRequirementsDocument,
    builder: ADFBuilder
  ): void {
    builder.heading(2, h => h.text('Requirements Priority'));

    const priority = requirements.requirements_priority;

    // In Scope Requirements
    if (priority.must_have && priority.must_have.length > 0) {
      builder.heading(3, h => h.text('In Scope Requirements'));
      builder.table(t => {
        t.row(r => {
          r.header('Requirement');
          r.header('Description');
        });

        priority.must_have.forEach(req => {
          t.row(r => {
            r.cell(req.requirement);
            r.cell(req.justification || 'Core capability required for launch');
          });
        });
      });
    }

    // Future Capabilities
    if (priority.should_have && priority.should_have.length > 0) {
      builder.heading(3, h => h.text('Future Capabilities'));
      builder.table(t => {
        t.row(r => {
          r.header('Requirement');
          r.header('Description');
          r.header('Potential Value');
        });

        priority.should_have.forEach(req => {
          t.row(r => {
            r.cell(req.requirement);
            r.cell('Future enhancement');
            r.cell(req.business_value || 'Not specified');
          });
        });
      });
    }
  }

  /**
   * Add risks & dependencies section
   */
  private addRisksDependenciesSection(
    requirements: ProductRequirementsDocument,
    builder: ADFBuilder
  ): void {
    builder.heading(2, h => h.text('Risks & Dependencies'));

    const risks = requirements.open_questions_risks;

    if (risks.risks && risks.risks.length > 0) {
      builder.bulletList(list => {
        list.item(i =>
          i.paragraph(p => {
            p.bold('Business risks: ');
            p.text(risks.risks?.map(r => r.risk_description).join('; ') ?? '');
          })
        );
      });
    }

    if (risks.dependencies && risks.dependencies.length > 0) {
      builder.bulletList(list => {
        list.item(i =>
          i.paragraph(p => {
            p.bold('Dependencies: ');
            p.text(risks.dependencies?.map(d => d.dependency).join('; ') ?? '');
          })
        );
      });
    }
  }

  /**
   * Add appendix section
   */
  private addAppendixSection(
    requirements: ProductRequirementsDocument,
    builder: ADFBuilder
  ): void {
    builder.heading(2, h => h.text('Appendix'));

    const { appendix } = requirements;

    // Key Terms
    if (appendix.glossary && appendix.glossary.length > 0) {
      builder.heading(3, h => h.text('Key Terms'));
      builder.table(t => {
        t.row(r => {
          r.header('Term');
          r.header('Definition');
          r.header('Context');
        });

        appendix.glossary.forEach(term => {
          t.row(r => {
            r.cell(term.term);
            r.cell(term.definition);
            r.cell(term.context || 'General');
          });
        });
      });
    }
  }

  /**
   * Get status color for status lozenge
   */
  private getStatusColor(status: string | null): string {
    switch (status) {
      case 'planning':
        return 'blue';
      case 'in_progress':
        return 'yellow';
      case 'review':
        return 'purple';
      case 'approved':
        return 'green';
      case 'implemented':
        return 'green';
      default:
        return 'default';
    }
  }
}
