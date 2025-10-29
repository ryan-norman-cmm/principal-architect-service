import type { ADRTemplateContext } from '@product-initiatives-api/architecture-decision-records-models';

export class ADRTemplate {
  static generateTitle(context: ADRTemplateContext): string {
    return `${context.adrId}: ${context.title}`;
  }

  static generate(context: ADRTemplateContext): string {
    const {
      // adrId,
      title,
      status,
      overview,
      problemStatement,
      options,
      evaluationCriteria,
      decisionOutcome,
      arbReview,
      implementationPlan,
      relatedInformation,
      tags,
      // decisionDate,
      // supersededBy,
      // updatedAt,
    } = context;

    let content = ``;

    // Helper function to format arrays or return empty string
    const formatArrayOrEmpty = (arr?: string[]): string => {
      if (!arr || arr.length === 0) return '';
      return arr.join(', ');
    };

    // Helper function to determine approval status
    const getApprovalStatus = (status: string): string => {
      if (status === 'approved') return 'Yes';
      if (status === 'rejected') return 'No';
      return ''; // Pending or other statuses
    };

    // Comprehensive Metadata Table at Top
    content += `
<table class="wrapped">
  <colgroup>
    <col style="width: 75px;" />
    <col />
  </colgroup>
  <tbody>
    <tr>
      <th class="highlight-grey" data-highlight-colour="grey"><strong>Title</strong></th>
      <td>${title}</td>
    </tr>
    <tr>
      <th class="highlight-grey" data-highlight-colour="grey"><strong>Overview</strong></th>
      <td>${overview.description}</td>
    </tr>
    <tr>
      <th class="highlight-grey" data-highlight-colour="grey"><strong>Business Drivers</strong></th>
      <td>${formatArrayOrEmpty(overview.businessDrivers)}</td>
    </tr>
    <tr>
      <th class="highlight-grey" data-highlight-colour="grey"><strong>Strategic Alignment</strong></th>
      <td>${formatArrayOrEmpty(overview.strategicAlignment)}</td>
    </tr>
    <tr>
      <th class="highlight-grey" data-highlight-colour="grey"><strong>Scope</strong></th>
      <td>${overview.scope || ''}</td>
    </tr>
    <tr>
      <th class="highlight-grey" data-highlight-colour="grey"><strong>Status</strong></th>
      <td><span style="background-color: ${this.getStatusColor(
        status
      )}; padding: 2px 6px; border-radius: 3px;">${status}</span></td>
        <ac:structured-macro ac:name="status">
          <ac:parameter ac:name="colour">${this.getStatusColor(
            status
          )}</ac:parameter>
          <ac:parameter ac:name="title">On track</ac:parameter>
          <ac:parameter ac:name="subtle">true</ac:parameter>
        </ac:structured-macro>
    </tr>
    <tr>
      <th class="highlight-grey" data-highlight-colour="grey"><strong>Owner</strong></th>
      <td>${overview.owner}</td>
    </tr>
    <tr>
      <th class="highlight-grey" data-highlight-colour="grey"><strong>Contributors</strong></th>
      <td>${formatArrayOrEmpty(overview.contributors)}</td>
    </tr>
    <tr>
      <th class="highlight-grey" data-highlight-colour="grey"><strong>Priority</strong></th>
      <td>${overview.priority}</td>
    </tr>
    <tr>
      <th class="highlight-grey" data-highlight-colour="grey"><strong>Due Date</strong></th>
      <td>${overview.dueDate || ''}</td>
    </tr>
    <tr>
      <th class="highlight-grey" data-highlight-colour="grey"><strong>Approved</strong></th>
      <td>${getApprovalStatus(status)}</td>
    </tr>
    <tr>
      <th class="highlight-grey" data-highlight-colour="grey"><strong>Approval Date</strong></th>
      <td>${overview.approvalDate || ''}</td>
    </tr>`;

    if (decisionOutcome?.selectedOption) {
      content += `
    <tr>
      <th class="highlight-grey" data-highlight-colour="grey"><strong>Decision</strong></th>
      <td>${decisionOutcome.selectedOption}</td>
    </tr>`;
    }

    content += `
  </tbody>
</table>`;

    // Helper function to format success criteria or constraints
    const formatCriteriaOrConstraints = (
      data: Record<string, string | string[]>
    ): string => {
      if (!data || Object.keys(data).length === 0) return '';

      const items = Object.entries(data)
        .map(([key, value]) => {
          const label = key.charAt(0).toUpperCase() + key.slice(1);
          if (Array.isArray(value)) {
            return `<strong>${label}:</strong><ul>${value
              .map(item => `<li>${item}</li>`)
              .join('')}</ul>`;
          }
          return `<strong>${label}:</strong> ${value}`;
        })
        .join('<br/>');

      return items;
    };

    // Problem Statement Section
    content += `
<h2>Problem Statement</h2>
<table class="wrapped">
  <colgroup>
    <col style="width: 75px;" />
    <col />
  </colgroup>
  <tbody>
    <tr>
      <th class="highlight-red" data-highlight-colour="red"><strong>Description</strong></th>
      <td>
        <strong>Need:</strong> ${problemStatement.need}<br/>
<strong>Challenge:</strong> ${problemStatement.challenge}<br/>
<strong>Decision:</strong> ${problemStatement.decisionRequired}<br/>
      </td>
    </tr>`;

    // Success Criteria row
    const successCriteria = problemStatement.successCriteria as Record<
      string,
      string | string[]
    >;
    const successCriteriaContent = formatCriteriaOrConstraints(successCriteria);
    if (successCriteriaContent) {
      content += `
    <tr>
      <th class="highlight-red" data-highlight-colour="red"><strong>Success Criteria</strong></th>
      <td>${successCriteriaContent}</td>
    </tr>`;
    }

    // Constraints row
    const constraints = problemStatement.constraints as Record<
      string,
      string | string[]
    >;
    const constraintsContent = formatCriteriaOrConstraints(constraints);
    if (constraintsContent) {
      content += `
    <tr>
      <th class="highlight-red" data-highlight-colour="red"><strong>Constraints</strong></th>
      <td>${constraintsContent}</td>
    </tr>`;
    }

    content += `
  </tbody>
</table>`;

    // Options Analysis Section
    content += `
<h2>Options</h2>`;

    options.forEach((option, index) => {
      content += `
<h3>Option ${index + 1}: ${option.name}</h3>
<div class="panel" style="background-color: #f4f5f7; padding: 10px;">
  <p>${option.overview}</p>
</div>`;

      if (option.architectureDiagram) {
        content += `
<h4>Architecture Diagram</h4>
<pre>${option.architectureDiagram}</pre>`;
      }

      content += `
<h4>Key Benefits</h4>
${option.keyBenefits
  .map(
    benefit =>
      `<strong><span style="color: #228B22;">✓</span></strong> ${benefit}</br>`
  )
  .join('\n')}

<h4>Key Risks</h4>
${option.keyRisks
  .map(
    risk =>
      `<strong><span style="color: #DCDFE4;">⚠</span></strong> ${risk}</br>`
  )
  .join('\n')}
`;
    });

    // Evaluation Criteria Section (comparison matrix)
    if (evaluationCriteria && Object.keys(evaluationCriteria).length > 0) {
      content += `
<h2>Evaluation Criteria</h2>
<table class="wrapped">
  <thead>
    <tr>
      <th class="highlight-grey" data-highlight-colour="grey"><strong>Criteria</strong></th>
      <th class="highlight-grey" data-highlight-colour="grey"><strong>Weight</strong></th>`;

      // Add column headers for each option
      options.forEach((option, index) => {
        content += `
      <th class="highlight-grey" data-highlight-colour="grey"><strong>Option ${
        index + 1
      }: ${option.name}</strong></th>`;
      });

      content += `
    </tr>
  </thead>
  <tbody>`;

      // Add rows for each criteria
      Object.entries(evaluationCriteria).forEach(
        ([criteriaKey, criteriaValue]) => {
          // Convert camelCase to human-readable format
          const criteriaLabel = criteriaKey
            .replace(/([A-Z])/g, ' $1')
            .replace(/^./, str => str.toUpperCase())
            .trim();

          content += `
    <tr>
      <td><strong>${criteriaLabel}</strong></td>`;

          // Check if criteriaValue is an object with weight and options (new format)
          if (
            typeof criteriaValue === 'object' &&
            criteriaValue !== null &&
            'weight' in criteriaValue
          ) {
            const criteriaObj = criteriaValue as {
              weight: string;
              options?: Record<
                string,
                { assessment: string; rating?: string } | string
              >;
            };

            // Add weight column
            content += `
      <td>${criteriaObj.weight || ''}</td>`;

            // Add columns for each option's assessment
            if (criteriaObj.options) {
              const criteriaOptions = criteriaObj.options;
              options.forEach(option => {
                const optionData = criteriaOptions[option.name];

                if (optionData && typeof optionData === 'object') {
                  // New format with assessment and rating
                  const { assessment, rating } = optionData as {
                    assessment: string;
                    rating?: string;
                  };

                  // Add rating indicator with emoji icons
                  let ratingIndicator = '';
                  if (rating) {
                    const ratingEmojis: Record<string, string> = {
                      good: '🟢',
                      okay: '🟡',
                      bad: '🔴',
                      evaluate: '⚠️',
                    };
                    const emoji = ratingEmojis[rating] || '⚪';

                    ratingIndicator = `${emoji} `;
                  }

                  content += `
      <td>${ratingIndicator}${assessment || ''}</td>`;
                } else if (typeof optionData === 'string') {
                  // Simple string format
                  content += `
      <td>${optionData}</td>`;
                } else {
                  // No data for this option
                  content += `
      <td></td>`;
                }
              });
            } else {
              // No option-specific data, add empty cells
              options.forEach(() => {
                content += `
      <td></td>`;
              });
            }
          } else if (typeof criteriaValue === 'string') {
            // Legacy format: simple string value (e.g., 'high_weight')
            // Display as weight, with empty option cells
            content += `
      <td>${criteriaValue}</td>`;
            options.forEach(() => {
              content += `
      <td></td>`;
            });
          } else {
            // Fallback: render empty cells
            content += `
      <td></td>`;
            options.forEach(() => {
              content += `
      <td></td>`;
            });
          }

          content += `
    </tr>`;
        }
      );

      content += `
  </tbody>
</table>`;
    }

    // Decision Outcome Section
    if (decisionOutcome) {
      content += `
<h2>Decision Outcome</h2>

<h3>Selected Option</h3>
<div class="panel" style="background-color: #e3fcef; padding: 10px; border-left: 3px solid #00875A;">
  <p><strong>${decisionOutcome.selectedOption}</strong></p>
</div>

<h3>Justification</h3>`;

      // Handle justification as either string or array
      const { justification } = decisionOutcome;
      if (typeof justification === 'string') {
        content += `<p>${justification}</p>`;
      } else if (Array.isArray(justification)) {
        content += `
<ul>
${justification.map(reason => `  <li>${reason}</li>`).join('\n')}
</ul>`;
      }

      // Handle stakeholders as either array or object
      if (decisionOutcome.stakeholders) {
        content += `
<h3>Stakeholders</h3>`;

        if (Array.isArray(decisionOutcome.stakeholders)) {
          // Simple array of stakeholders
          content += `
<ul>
${decisionOutcome.stakeholders.map(s => `  <li>${s}</li>`).join('\n')}
</ul>`;
        } else {
          // Object with decisionMakers, consulted, informed
          const stakeholders = decisionOutcome.stakeholders as {
            decisionMakers?: string[];
            consulted?: string[];
            informed?: string[];
          };

          if (
            stakeholders.decisionMakers &&
            stakeholders.decisionMakers.length > 0
          ) {
            content += `
<h4>Decision Makers</h4>
<ul>
${stakeholders.decisionMakers.map(dm => `  <li>${dm}</li>`).join('\n')}
</ul>`;
          }

          if (stakeholders.consulted && stakeholders.consulted.length > 0) {
            content += `
<h4>Consulted</h4>
<ul>
${stakeholders.consulted.map(c => `  <li>${c}</li>`).join('\n')}
</ul>`;
          }

          if (stakeholders.informed && stakeholders.informed.length > 0) {
            content += `
<h4>Informed</h4>
<ul>
${stakeholders.informed.map(i => `  <li>${i}</li>`).join('\n')}
</ul>`;
          }
        }
      }
    }

    // Implementation Plan Section
    if (implementationPlan) {
      content += `
<h2>Implementation Plan</h2>`;

      if (
        implementationPlan.keyMilestones &&
        implementationPlan.keyMilestones.length > 0
      ) {
        content += `
<h3>Key Milestones</h3>
<table class="wrapped">
  <thead>
    <tr>
      <th>Milestone</th>
      <th>Description</th>
      <th>Target Date</th>
      <th>Owner</th>
      <th>Status</th>
    </tr>
  </thead>
  <tbody>
${implementationPlan.keyMilestones
  .map(
    milestone => `
    <tr>
      <td>${milestone.milestone}</td>
      <td>${milestone.description}</td>
      <td>${milestone.targetDate}</td>
      <td>${milestone.owner}</td>
      <td>${milestone.status}</td>
    </tr>`
  )
  .join('')}
  </tbody>
</table>`;
      }

      if (
        implementationPlan.responsibilities &&
        implementationPlan.responsibilities.length > 0
      ) {
        content += `
<h3>Responsibilities</h3>
<table class="wrapped">
  <thead>
    <tr>
      <th>Team</th>
      <th>Responsibility</th>
      <th>Primary Owner</th>
      <th>Timeline</th>
    </tr>
  </thead>
  <tbody>
${implementationPlan.responsibilities
  .map(
    resp => `
    <tr>
      <td>${resp.team}</td>
      <td>${resp.responsibility}</td>
      <td>${resp.primaryOwner}</td>
      <td>${resp.startDate || ''} - ${resp.endDate || ''}</td>
    </tr>`
  )
  .join('')}
  </tbody>
</table>`;
      }
    }

    // ARB Review Section
    if (arbReview) {
      content += `
<h2>ARB Review</h2>
<table class="wrapped">
  <colgroup>
    <col style="width: 200px;" />
    <col />
  </colgroup>
  <tbody>`;

      if (arbReview.receivedOn) {
        content += `
    <tr>
      <td><strong>Received On</strong></td>
      <td>${arbReview.receivedOn}</td>
    </tr>`;
      }

      if (arbReview.scheduledForReview) {
        content += `
    <tr>
      <td><strong>Scheduled For Review</strong></td>
      <td>${arbReview.scheduledForReview}</td>
    </tr>`;
      }

      if (arbReview.recommendations) {
        content += `
    <tr>
      <td><strong>Recommendations</strong></td>
      <td>${arbReview.recommendations}</td>
    </tr>`;
      }

      if (arbReview.nextSteps) {
        content += `
    <tr>
      <td><strong>Next Steps</strong></td>
      <td>${arbReview.nextSteps}</td>
    </tr>`;
      }

      content += `
  </tbody>
</table>`;
    }

    // Related Information Section
    if (relatedInformation) {
      content += `
<h2>Related Information</h2>`;

      if (
        relatedInformation.dependencies &&
        relatedInformation.dependencies.length > 0
      ) {
        content += `
<h3>Dependencies</h3>
<table class="wrapped">
  <thead>
    <tr>
      <th>Dependency</th>
      <th>Details</th>
      <th>Status</th>
    </tr>
  </thead>
  <tbody>
${relatedInformation.dependencies
  .map(
    dep => `
    <tr>
      <td>${dep.dependency}</td>
      <td>${dep.details}</td>
      <td>${dep.status}</td>
    </tr>`
  )
  .join('')}
  </tbody>
</table>`;
      }

      if (
        relatedInformation.references &&
        relatedInformation.references.length > 0
      ) {
        content += `
<h3>References</h3>
<ul>
${relatedInformation.references
  .map(
    ref => `  <li><a href="${ref.link}">${ref.reference}</a> (${ref.type})</li>`
  )
  .join('\n')}
</ul>`;
      }
    }

    // Tags Section
    if (tags && tags.length > 0) {
      content += `
<h2>Tags</h2>
<p>
${tags
  .map(
    tag =>
      `<span style="background-color: #dfe1e6; padding: 2px 6px; margin-right: 4px; border-radius: 3px;">${tag}</span>`
  )
  .join(' ')}
</p>`;
    }

    return content;
  }

  private static getStatusColor(status: string): string {
    const colorMap: Record<string, string> = {
      draft: 'Gray',
      under_review: 'Orange',
      approved: 'Green',
      rejected: 'Red',
      superseded: 'Purple',
    };
    return colorMap[status] || 'White';
  }
}
