/**
 * Product Requirements to ADF Mapper
 *
 * Transforms Product Requirements entities into Atlassian Document Format for Confluence export.
 * Follows the canonical pattern established in constitution Principle VII.
 *
 * @see specs/001-adf-mapper-consistency/quickstart.md
 * @see libs/confluence-client/src/lib/mappers/README.md
 */

import {
  ADFBuilder,
  ADFValidator,
  type ADFDoc,
} from '@product-initiatives-api/confluence-client';
import type {
  ProductRequirementsDocument,
  RequirementOpenItem,
  SuccessMetric,
  UserRole,
  PageScreen,
  DataElement,
  UserAction,
  Workflow,
  WorkflowStep,
  DecisionPoint,
  InternalService,
  ExternalService,
  MustHaveRequirement,
  WontHaveRequirement,
  Risk,
  Dependency,
  GlossaryEntry,
  Role,
} from '@product-initiatives-api/product-requirements-models';

/**
 * Mapper for transforming Product Requirements entities to ADF format
 */
export class ProductRequirementsToADFMapper {
  /** ADF validator instance for document validation */
  private validator = new ADFValidator();

  /**
   * Transform product requirements resource to ADF document
   *
   * @param resource - The product requirements entity to transform
   * @returns Validated ADF document ready for Confluence publishing
   * @throws Error if generated ADF fails validation
   */
  mapToADF(resource: ProductRequirementsDocument): ADFDoc {
    const builder = new ADFBuilder();

    // Build document sections in logical order
    this.buildDocumentMetadataSection(builder, resource);
    this.buildSummarySection(builder, resource);
    this.buildMissingRequirementsSection(builder, resource);
    this.buildProblemSolutionSection(builder, resource);
    this.buildUsersStakeholdersSection(builder, resource);
    this.buildAccessPermissionsSection(builder, resource);
    this.buildUIRequirementsSection(builder, resource);
    this.buildWorkflowsSection(builder, resource);
    this.buildServicesIntegrationsSection(builder, resource);
    this.buildRequirementsPrioritySection(builder, resource);
    this.buildRisksDependenciesSection(builder, resource);
    this.buildAppendixSection(builder, resource);

    const doc = builder.build();

    // Mandatory validation
    const result = this.validator.validate(doc);
    if (!result.valid) {
      throw new Error(
        `Generated ADF is invalid: ${result.errors
          .map(e => `${e.path}: ${e.message}`)
          .join(', ')}`
      );
    }

    return doc;
  }

  /**
   * Build document metadata section with project details
   */
  private buildDocumentMetadataSection(
    builder: ADFBuilder,
    req: ProductRequirementsDocument
  ): void {
    // Add document metadata fields
    const metadata = req.project_metadata;
    const initiativeId = req._id || 'Not specified';
    const status = metadata.project_status || 'Draft';
    const author = metadata.author || 'Not specified';
    const created =
      metadata.created_date || metadata.last_modified || 'Not specified';

    // Build metadata lines with proper bold formatting
    builder.paragraph(p => p.bold('Initiative ID:').text(` ${initiativeId}`));
    builder.paragraph(p => p.bold('Document Status:').text(` ${status}`));
    builder.paragraph(p => p.bold('Product Owner:').text(` ${author}`));
    builder.paragraph(p => p.bold('Created:').text(` ${created}`));
    builder.paragraph(p => p.bold('Priority:').text(' HIGH'));

    builder.rule();
  }

  /**
   * Build summary section with key metrics
   */
  private buildSummarySection(
    builder: ADFBuilder,
    req: ProductRequirementsDocument
  ): void {
    builder.heading(2, 'Summary');

    const userRoleCount = req.users_and_stakeholders?.roles?.length || 0;
    const pages_screens = req.ui_requirements?.pages_screens || [];
    const uiScreenCount = pages_screens.length;
    const workflows = req.workflows || [];
    const workflowCount = workflows.length;
    const internalServiceCount =
      req.services_integrations?.internal_services?.length || 0;
    const externalServiceCount =
      req.services_integrations?.external_services?.length || 0;

    builder.bulletList(l => {
      l.item(b => {
        b.paragraph(p => p.bold('User Roles:').text(` ${userRoleCount} total`));
      });
      l.item(b => {
        b.paragraph(p =>
          p.bold('UI Screens/Components:').text(` ${uiScreenCount} total`)
        );
      });
      l.item(b => {
        b.paragraph(p =>
          p.bold('Key Workflows:').text(` ${workflowCount} total`)
        );
      });
      l.item(b => {
        b.paragraph(p =>
          p.bold('Internal Services:').text(` ${internalServiceCount} total`)
        );
      });
      l.item(b => {
        b.paragraph(p =>
          p
            .bold('External Integrations:')
            .text(` ${externalServiceCount} total`)
        );
      });
    });

    builder.rule();
  }

  /**
   * Build missing requirements section
   */
  private buildMissingRequirementsSection(
    builder: ADFBuilder,
    req: ProductRequirementsDocument
  ): void {
    builder.heading(3, 'Missing Requirements');

    const openItems = req.requirement_open_items || [];
    if (openItems.length === 0) {
      builder.paragraph('No missing requirements identified.');
    } else {
      builder.table(t => {
        t.row(r => {
          r.header('Missing Requirement');
          r.header('Answer');
          r.header('Answered By');
          r.header('Answered On');
        });
        openItems.forEach((item: RequirementOpenItem) => {
          t.row(r => {
            r.cell(item.open_item || 'Not specified');
            r.cell(item.answer || '');
            r.cell(item.answered_by || '');
            r.cell(item.answered_on || '');
          });
        });
      });
    }

    builder.rule();
  }

  /**
   * Build problem and solution section
   */
  private buildProblemSolutionSection(
    builder: ADFBuilder,
    req: ProductRequirementsDocument
  ): void {
    builder.heading(2, 'Problem & Solution');

    // Problem Statement
    builder.heading(3, 'Problem Statement');

    const problemStatement =
      req.problem_and_solution?.problem_statement || 'Not specified';
    builder.paragraph(problemStatement);

    builder.paragraph(p =>
      p.bold('Who has this problem and how painful is it?')
    );
    const primarySufferer = req.problem_and_solution?.primary_sufferer;
    const secondaryImpact = req.problem_and_solution?.secondary_impact;
    builder.bulletList(l => {
      if (primarySufferer) {
        l.item(b => {
          b.paragraph(p =>
            p
              .bold('Primary sufferer:')
              .text(` ${primarySufferer.role} - ${primarySufferer.impact}`)
          );
        });
      } else {
        l.item(b => {
          b.paragraph(p => p.bold('Primary sufferer:').text(' Not specified'));
        });
      }
      if (secondaryImpact) {
        l.item(b => {
          b.paragraph(p =>
            p
              .bold('Secondary impact:')
              .text(
                ` ${secondaryImpact.stakeholders.join(', ')} - ${
                  secondaryImpact.impact
                }`
              )
          );
        });
      } else {
        l.item(b => {
          b.paragraph(p => p.bold('Secondary impact:').text(' Not specified'));
        });
      }
    });

    // Solution Overview - only show if there's content
    const proposedSolution = req.problem_and_solution?.proposed_solution;
    const userFacingCapabilities =
      req.problem_and_solution?.user_facing_capabilities || [];
    const coreServices = req.problem_and_solution?.core_services || [];
    const expectedBenefits = req.problem_and_solution?.expected_benefits || [];

    const hasSolutionContent =
      proposedSolution ||
      userFacingCapabilities.length > 0 ||
      coreServices.length > 0 ||
      expectedBenefits.length > 0;

    if (hasSolutionContent) {
      builder.heading(3, 'Solution Overview');

      if (proposedSolution) {
        builder.paragraph(proposedSolution);
      }

      if (userFacingCapabilities.length > 0) {
        builder.paragraph(p => p.bold('User-Facing Capabilities:'));
        builder.bulletList(l => {
          userFacingCapabilities.forEach((cap: string) => l.item(cap));
        });
      }

      if (coreServices.length > 0) {
        builder.paragraph(p => p.bold('Core Services:'));
        builder.bulletList(l => {
          coreServices.forEach((svc: string) => l.item(svc));
        });
      }

      if (expectedBenefits.length > 0) {
        builder.paragraph(p => p.bold('Expected Benefits:'));
        builder.bulletList(l => {
          expectedBenefits.forEach((benefit: string) => l.item(benefit));
        });
      }
    }

    // Assumptions
    builder.heading(3, 'Assumptions');
    const assumptions = req.feature_summary?.assumptions || [];
    if (assumptions.length === 0) {
      builder.paragraph('No assumptions documented.');
    } else {
      builder.bulletList(l => {
        assumptions.forEach((assumption: string) => l.item(assumption));
      });
    }

    // Success Metrics
    builder.heading(3, 'Success Metrics');

    const successMetrics = req.feature_summary?.success_metrics || [];

    if (successMetrics.length > 0) {
      builder.table(t => {
        t.row(r => {
          r.header('Success Indicator');
          r.header('Leading Indicators');
          r.header('Lagging Indicators');
        });
        successMetrics.forEach((metric: SuccessMetric) => {
          t.row(r => {
            r.cell(metric.success_indicator || 'Not specified');
            r.cell(
              Array.isArray(metric.leading_indicators)
                ? metric.leading_indicators.join('; ')
                : 'Not specified'
            );
            r.cell(
              Array.isArray(metric.lagging_indicators)
                ? metric.lagging_indicators.join('; ')
                : 'Not specified'
            );
          });
        });
      });
    } else {
      builder.paragraph('No success metrics defined.');
    }

    builder.rule();
  }

  /**
   * Build users and stakeholders section
   */
  private buildUsersStakeholdersSection(
    builder: ADFBuilder,
    req: ProductRequirementsDocument
  ): void {
    builder.heading(2, 'Users & Stakeholders');

    builder.heading(3, 'User Roles & Goals');

    const userRoles = req.users_and_stakeholders?.roles || [];
    if (userRoles.length === 0) {
      builder.paragraph('No user roles defined.');
    } else {
      builder.table(t => {
        t.row(r => {
          r.header('User Type');
          r.header('What They Need To Do');
          r.header('Anticipated User Volume');
          r.header('Usage Frequency');
          r.header('Network Category');
        });
        userRoles.forEach((role: UserRole) => {
          t.row(r => {
            r.cell(role.user_type || 'Not specified');
            r.cell(role.needs_to_do || 'Not specified');
            r.cell(
              String(
                role.current_user_count ||
                  role.future_user_count ||
                  'Not specified'
              )
            );
            r.cell(role.usage_frequency || 'Not specified');
            r.cell(role.network_category || 'Not specified');
          });
        });
      });

      // Add detailed role information
      builder.heading(4, 'User Role Details');
      userRoles.forEach((role: UserRole) => {
        const roleType = role.user_type || 'Untitled Role';
        builder.heading(5, roleType);

        const painPoints = role.pain_points || [];
        if (painPoints.length > 0) {
          builder.paragraph(p => p.bold('Pain Points:'));
          builder.bulletList(l => {
            painPoints.forEach((pain: string) => l.item(pain));
          });
        }

        const goals = role.goals || [];
        if (goals.length > 0) {
          builder.paragraph(p => p.bold('Goals:'));
          builder.bulletList(l => {
            goals.forEach((goal: string) => l.item(goal));
          });
        }

        const primaryUseCases = role.primary_use_cases || [];
        if (primaryUseCases.length > 0) {
          builder.paragraph(p => p.bold('Primary Use Cases:'));
          builder.bulletList(l => {
            primaryUseCases.forEach((useCase: string) => l.item(useCase));
          });
        }
      });
    }

    builder.rule();
  }

  /**
   * Build access and permissions section
   */
  private buildAccessPermissionsSection(
    builder: ADFBuilder,
    req: ProductRequirementsDocument
  ): void {
    builder.heading(2, 'Access & Permissions');

    builder.heading(3, 'User Access Matrix');

    const roles = req.access_permissions?.roles || [];
    if (roles.length === 0) {
      builder.paragraph('No access permissions defined.');
    } else {
      builder.table(t => {
        t.row(r => {
          r.header('Role Name');
          r.header('Permissions');
          r.header('Restrictions');
        });
        roles.forEach((role: Role) => {
          t.row(r => {
            r.cell(role.role_name || 'Not specified');
            r.cell(
              Array.isArray(role.permissions)
                ? role.permissions
                    .map(p => `${p.resource}: ${p.actions.join(', ')}`)
                    .join('; ')
                : 'Not specified'
            );
            r.cell(
              Array.isArray(role.restrictions)
                ? role.restrictions.join('; ')
                : 'Not specified'
            );
          });
        });
      });
    }

    builder.rule();
  }

  /**
   * Build UI requirements section
   */
  private buildUIRequirementsSection(
    builder: ADFBuilder,
    req: ProductRequirementsDocument
  ): void {
    builder.heading(2, 'User Interface Requirements');

    builder.heading(3, 'Screen Inventory');

    const screens = req.ui_requirements?.pages_screens || [];
    if (screens.length === 0) {
      builder.paragraph('No UI screens defined.');
      builder.rule();
      return;
    }

    builder.table(t => {
      t.row(r => {
        r.header('Screen Name');
        r.header('Type');
        r.header('Purpose');
        r.header('Users');
      });
      screens.forEach((screen: PageScreen) => {
        t.row(r => {
          r.cell(screen.page_name || 'Not specified');
          r.cell('Screen');
          r.cell(screen.purpose || 'Not specified');
          r.cell(
            Array.isArray(screen.user_roles)
              ? screen.user_roles.join(', ')
              : 'Not specified'
          );
        });
      });
    });

    // Screen Details
    builder.heading(3, 'Screen Details');
    screens.forEach((screen: PageScreen) => {
      builder.heading(4, `Screen: ${screen.page_name || 'Untitled'}`);

      // Data Displayed
      builder.paragraph(p => p.bold('Data Displayed:'));
      const dataElements = screen.data_elements || [];
      if (dataElements.length === 0) {
        builder.paragraph('No data elements specified.');
      } else {
        builder.table(t => {
          t.row(r => {
            r.header('Data Element');
            r.header('Description');
            r.header('Source');
          });
          dataElements.forEach((elem: DataElement) => {
            t.row(r => {
              r.cell(elem.element || 'Not specified');
              r.cell(elem.description);
              r.cell(elem.source || 'Not specified');
            });
          });
        });
      }

      // User Actions
      builder.paragraph(p => p.bold('User Actions:'));
      const actions = screen.user_actions || [];
      if (actions.length === 0) {
        builder.paragraph('No user actions specified.');
      } else {
        builder.table(t => {
          t.row(r => {
            r.header('Action');
            r.header('Description');
          });
          actions.forEach((action: UserAction) => {
            t.row(r => {
              r.cell(action.action || 'Not specified');
              r.cell(action.description);
            });
          });
        });
      }
    });

    builder.rule();
  }

  /**
   * Build workflows and processes section
   */
  private buildWorkflowsSection(
    builder: ADFBuilder,
    req: ProductRequirementsDocument
  ): void {
    builder.heading(2, 'Workflows & Processes');

    builder.heading(3, 'Workflow Definitions');

    const workflows = req.workflows || [];
    if (workflows.length === 0) {
      builder.paragraph('No workflows defined.');
      builder.rule();
      return;
    }

    builder.table(t => {
      t.row(r => {
        r.header('Workflow Name');
        r.header('Frequency');
        r.header('Volume');
        r.header('Starting Point');
        r.header('Success Endpoint');
      });
      workflows.forEach((wf: Workflow) => {
        t.row(r => {
          r.cell(wf.name || 'Not specified');
          r.cell(String(wf.frequency || 'Not specified'));
          r.cell(String(wf.volume || 'Not specified'));
          r.cell(wf.starting_point || 'Not specified');
          r.cell(wf.success_endpoint || 'Not specified');
        });
      });
    });

    // Workflow Steps Detail
    builder.heading(3, 'Workflow Steps Detail');
    workflows.forEach((wf: Workflow, index: number) => {
      builder.heading(4, `Workflow #${index + 1}: ${wf.name || 'Untitled'}`);

      const steps = wf.steps || [];
      if (steps.length === 0) {
        builder.paragraph('No steps defined.');
      } else {
        builder.table(t => {
          t.row(r => {
            r.header('Step');
            r.header('Action');
            r.header('Who Does This');
          });
          steps.forEach((step: WorkflowStep, stepIndex: number) => {
            t.row(r => {
              r.cell(String(stepIndex + 1));
              r.cell(step.action || 'Not specified');
              r.cell(step.actor || 'Not specified');
            });
          });
        });
      }
    });

    // Decision Points (extract from all workflows)
    builder.heading(3, 'Decision Points');
    const allDecisionPoints: Array<DecisionPoint & { workflowName: string }> =
      [];
    workflows.forEach((wf: Workflow) => {
      const wfDecisionPoints = wf.decision_points || [];
      wfDecisionPoints.forEach((dp: DecisionPoint) => {
        allDecisionPoints.push({
          ...dp,
          workflowName: wf.name || 'Untitled Workflow',
        });
      });
    });

    if (allDecisionPoints.length === 0) {
      builder.paragraph('No decision points defined.');
    } else {
      builder.table(t => {
        t.row(r => {
          r.header('Workflow');
          r.header('Decision');
          r.header('Information Needed');
          r.header('Outcomes');
          r.header('Decision Maker');
        });
        allDecisionPoints.forEach(dp => {
          t.row(r => {
            r.cell(dp.workflowName);
            r.cell(dp.decision || 'Not specified');
            r.cell(dp.information_needed || 'Not specified');
            r.cell(dp.outcomes || 'Not specified');
            r.cell(dp.decision_maker || 'Not specified');
          });
        });
      });
    }

    builder.rule();
  }

  /**
   * Build services and integrations section
   */
  private buildServicesIntegrationsSection(
    builder: ADFBuilder,
    req: ProductRequirementsDocument
  ): void {
    builder.heading(2, 'Services & Integration Points');

    // CMM Service Dependencies
    builder.heading(3, 'CMM Service Dependencies');
    const internalServices = req.services_integrations?.internal_services || [];
    if (internalServices.length === 0) {
      builder.paragraph('No internal service dependencies.');
    } else {
      builder.table(t => {
        t.row(r => {
          r.header('Service');
          r.header('What We Need From Them');
          r.header('Actions We Ask Them To Do');
        });
        internalServices.forEach((svc: InternalService) => {
          t.row(r => {
            r.cell(svc.service_name || 'Not specified');
            r.cell(svc.purpose || 'Not specified');
            r.cell('Not specified');
          });
        });
      });
    }

    // External Partners & Systems
    builder.heading(3, 'External Partners & Systems');
    const externalPartners = req.services_integrations?.external_services || [];
    if (externalPartners.length === 0) {
      builder.paragraph('No external partner dependencies.');
    } else {
      builder.table(t => {
        t.row(r => {
          r.header('Partner');
          r.header('What We Send Them');
          r.header('What They Send Us');
          r.header('Workflow Blocked if Unavailable?');
          r.header('How we send data');
          r.header('How we consume data');
        });
        externalPartners.forEach((partner: ExternalService) => {
          t.row(r => {
            r.cell(partner.service_name || 'Not specified');
            r.cell('Not specified');
            r.cell('Not specified');
            r.cell('No');
            r.cell(partner.integration_method || 'Not specified');
            r.cell(partner.integration_method || 'Not specified');
          });
        });
      });
    }

    builder.rule();
  }

  /**
   * Build requirements priority section
   */
  private buildRequirementsPrioritySection(
    builder: ADFBuilder,
    req: ProductRequirementsDocument
  ): void {
    builder.heading(2, 'Requirements Priority');

    // In Scope Requirements
    builder.heading(3, 'In Scope Requirements');
    const mustHaveReqs = req.requirements_priority?.must_have || [];
    if (mustHaveReqs.length === 0) {
      builder.paragraph('No must-have requirements defined.');
    } else {
      builder.table(t => {
        t.row(r => {
          r.header('Requirement');
          r.header('Description');
        });
        mustHaveReqs.forEach((item: MustHaveRequirement) => {
          t.row(r => {
            r.cell(item.requirement || 'Not specified');
            r.cell(item.justification || 'Not specified');
          });
        });
      });
    }

    // Out of Scope (Won't Have)
    builder.heading(3, "Out of Scope (Won't Have)");
    const wontHaveReqs = req.requirements_priority?.wont_have || [];
    if (wontHaveReqs.length === 0) {
      builder.paragraph('No out-of-scope requirements defined.');
    } else {
      builder.table(t => {
        t.row(r => {
          r.header('Requirement');
          r.header('Description');
          r.header('Potential Value');
        });
        wontHaveReqs.forEach((item: WontHaveRequirement) => {
          t.row(r => {
            r.cell(item.requirement || 'Not specified');
            r.cell(item.reason_excluded || 'Not specified');
            r.cell(item.future_release ? 'Yes' : 'No');
          });
        });
      });
    }

    builder.rule();
  }

  /**
   * Build risks and dependencies section
   */
  private buildRisksDependenciesSection(
    builder: ADFBuilder,
    req: ProductRequirementsDocument
  ): void {
    builder.heading(2, 'Risks & Dependencies');

    const businessRisks = req.open_questions_risks?.risks || [];
    const dependencies = req.open_questions_risks?.dependencies || [];

    // Business Risks Table
    builder.heading(3, 'Business Risks');
    if (businessRisks.length === 0) {
      builder.paragraph('None identified');
    } else {
      builder.table(t => {
        t.row(r => {
          r.header('Risk Description');
          r.header('Probability');
          r.header('Impact');
          r.header('Mitigation Strategy');
          r.header('Owner');
          r.header('Status');
        });
        businessRisks.forEach((risk: Risk) => {
          t.row(r => {
            r.cell(risk.risk_description || 'Not specified');
            r.cell(risk.probability || 'Not specified');
            r.cell(risk.impact || 'Not specified');
            r.cell(risk.mitigation_strategy || 'Not specified');
            r.cell(risk.owner || 'Not specified');
            r.cell(risk.status || 'Not specified');
          });
        });
      });
    }

    // Dependencies Table
    builder.heading(3, 'Dependencies');
    if (dependencies.length === 0) {
      builder.paragraph('None identified');
    } else {
      builder.table(t => {
        t.row(r => {
          r.header('Dependency');
          r.header('Type');
          r.header('Owner');
          r.header('Target Date');
          r.header('Risk if Delayed');
        });
        dependencies.forEach((dep: Dependency) => {
          t.row(r => {
            r.cell(dep.dependency || 'Not specified');
            r.cell(dep.type || 'Not specified');
            r.cell(dep.owner || 'Not specified');
            r.cell(dep.target_date || 'Not specified');
            r.cell(dep.risk_if_delayed || 'Not specified');
          });
        });
      });
    }

    builder.rule();
  }

  /**
   * Build appendix section
   */
  private buildAppendixSection(
    builder: ADFBuilder,
    req: ProductRequirementsDocument
  ): void {
    builder.heading(2, 'Appendix');

    builder.heading(3, 'Key Terms');
    const glossary = req.appendix?.glossary || [];
    if (glossary.length === 0) {
      builder.paragraph('No key terms defined.');
    } else {
      builder.table(t => {
        t.row(r => {
          r.header('Term');
          r.header('Definition');
          r.header('Context');
        });
        glossary.forEach((entry: GlossaryEntry) => {
          t.row(r => {
            r.cell(entry.term || 'Not specified');
            r.cell(entry.definition || 'Not specified');
            r.cell(entry.context || 'Not specified');
          });
        });
      });
    }
  }
}
