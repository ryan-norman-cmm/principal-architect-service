import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {
  ConfluenceService,
  ADFBuilder,
} from '@product-initiatives-api/confluence-client';
import { ProductRequirement } from '../entities/product-requirement.entity';
import { ProductRequirementsFileStorage } from '../storage/product-requirements-file.storage';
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

export interface PublishResult {
  success: boolean;
  pageUrl?: string;
  error?: string;
}

@Injectable()
export class ProductRequirementsConfluencePublisherService {
  constructor(
    @InjectRepository(ProductRequirement)
    private readonly requirementsRepository: Repository<ProductRequirement>,
    private readonly fileStorage: ProductRequirementsFileStorage,
    private readonly confluenceService: ConfluenceService
  ) {}

  /**
   * Publish product requirements to Confluence (updates existing page)
   * @param requirementId - The ID of the product requirement to publish
   * @returns Publication result with success status
   */
  async publish(requirementId: string): Promise<PublishResult> {
    try {
      // 1. Fetch the product requirement entity
      const requirement = await this.requirementsRepository.findOne({
        where: { id: requirementId },
      });

      if (!requirement) {
        throw new BadRequestException(
          `Product requirement with ID ${requirementId} not found`
        );
      }

      // 2. Validate Confluence URL exists
      if (
        !requirement.confluencePageUrl ||
        requirement.confluencePageUrl.trim() === ''
      ) {
        throw new BadRequestException(
          'Confluence page URL is required. Please set it first.'
        );
      }

      // 3. Extract page ID from URL
      const pageId = this.extractPageIdFromUrl(requirement.confluencePageUrl);
      if (!pageId) {
        throw new BadRequestException('Invalid Confluence page URL format');
      }

      // 4. Load requirements document from file storage
      const requirementsDoc = await this.fileStorage.findById(
        requirement.fileId
      );

      if (!requirementsDoc) {
        throw new BadRequestException(
          `Requirements file not found for ID ${requirement.fileId}`
        );
      }

      // 5. Transform to ADF format
      const adfDoc = this.buildADF(requirementsDoc);
      const content = JSON.stringify(adfDoc);

      // 6. Update the Confluence page (without changing the title)
      await this.confluenceService.updatePage(
        pageId,
        content,
        undefined,
        'atlas_doc_format'
      );

      return {
        success: true,
        pageUrl: requirement.confluencePageUrl,
      };
    } catch (error) {
      return {
        success: false,
        error: `Failed to publish to Confluence: ${
          error instanceof Error ? error.message : 'Unknown error'
        }`,
      };
    }
  }

  /**
   * Build comprehensive ADF document following the standard PRD template
   * @private
   */
  private buildADF(req: ProductRequirementsDocument) {
    const builder = new ADFBuilder();

    // === DOCUMENT METADATA ===
    this.buildDocumentMetadata(builder, req);

    // === SUMMARY SECTION ===
    this.buildSummarySection(builder, req);

    // === MISSING REQUIREMENTS SECTION ===
    this.buildMissingRequirementsSection(builder, req);

    // === PROBLEM & SOLUTION SECTION ===
    this.buildProblemSolutionSection(builder, req);

    // === USERS & STAKEHOLDERS SECTION ===
    this.buildUsersStakeholdersSection(builder, req);

    // === ACCESS & PERMISSIONS SECTION ===
    this.buildAccessPermissionsSection(builder, req);

    // === UI REQUIREMENTS SECTION ===
    this.buildUIRequirementsSection(builder, req);

    // === WORKFLOWS & PROCESSES SECTION ===
    this.buildWorkflowsSection(builder, req);

    // === SERVICES & INTEGRATION POINTS SECTION ===
    this.buildServicesIntegrationsSection(builder, req);

    // === REQUIREMENTS PRIORITY SECTION ===
    this.buildRequirementsPrioritySection(builder, req);

    // === RISKS & DEPENDENCIES SECTION ===
    this.buildRisksDependenciesSection(builder, req);

    // === APPENDIX SECTION ===
    this.buildAppendixSection(builder, req);

    return builder.build();
  }

  private buildDocumentMetadata(
    builder: ADFBuilder,
    req: ProductRequirementsDocument
  ) {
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

    // Add horizontal rule separator
    builder.rule();
  }

  private buildSummarySection(
    builder: ADFBuilder,
    req: ProductRequirementsDocument
  ) {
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
  }

  private buildMissingRequirementsSection(
    builder: ADFBuilder,
    req: ProductRequirementsDocument
  ) {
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

    // Add horizontal rule after Missing Requirements
    builder.rule();
  }

  private buildProblemSolutionSection(
    builder: ADFBuilder,
    req: ProductRequirementsDocument
  ) {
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

    // Add horizontal rule after Problem & Solution section
    builder.rule();
  }

  private buildUsersStakeholdersSection(
    builder: ADFBuilder,
    req: ProductRequirementsDocument
  ) {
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

    // Add horizontal rule after Users & Stakeholders section
    builder.rule();
  }

  private buildAccessPermissionsSection(
    builder: ADFBuilder,
    req: ProductRequirementsDocument
  ) {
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

    // Add horizontal rule after Access & Permissions section
    builder.rule();
  }

  private buildUIRequirementsSection(
    builder: ADFBuilder,
    req: ProductRequirementsDocument
  ) {
    builder.heading(2, 'User Interface Requirements');

    builder.heading(3, 'Screen Inventory');

    const screens = req.ui_requirements?.pages_screens || [];
    if (screens.length === 0) {
      builder.paragraph('No UI screens defined.');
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

    // Add horizontal rule after UI Requirements section
    builder.rule();
  }

  private buildWorkflowsSection(
    builder: ADFBuilder,
    req: ProductRequirementsDocument
  ) {
    builder.heading(2, 'Workflows & Processes');

    builder.heading(3, 'Workflow Definitions');

    const workflows = req.workflows || [];
    if (workflows.length === 0) {
      builder.paragraph('No workflows defined.');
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

    // Add horizontal rule after Workflows & Processes section
    builder.rule();
  }

  private buildServicesIntegrationsSection(
    builder: ADFBuilder,
    req: ProductRequirementsDocument
  ) {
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

    // Add horizontal rule after Services & Integration Points section
    builder.rule();
  }

  private buildRequirementsPrioritySection(
    builder: ADFBuilder,
    req: ProductRequirementsDocument
  ) {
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

    // Add horizontal rule after Requirements Priority section
    builder.rule();
  }

  private buildRisksDependenciesSection(
    builder: ADFBuilder,
    req: ProductRequirementsDocument
  ) {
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

    // Add horizontal rule after Risks & Dependencies section
    builder.rule();
  }

  private buildAppendixSection(
    builder: ADFBuilder,
    req: ProductRequirementsDocument
  ) {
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

  /**
   * Extract page ID from Confluence URL
   * @private
   */
  private extractPageIdFromUrl(url: string): string | null {
    try {
      const match = url.match(/\/pages\/(\d+)/);
      return match ? match[1] : null;
    } catch {
      return null;
    }
  }
}
