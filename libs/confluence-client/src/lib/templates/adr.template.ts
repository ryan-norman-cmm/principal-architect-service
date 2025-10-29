import type { ADRTemplateContext } from '@product-initiatives-api/architecture-decision-records-models';

export class ADRTemplate {
  static generateTitle(context: ADRTemplateContext): string {
    return `${context.adrId}: ${context.title}`;
  }

  static generate(context: ADRTemplateContext): string {
    const {
      adrId,
      title,
      status,
      overview,
      problemStatement,
      options,
      decisionOutcome,
      arbReview,
      implementationPlan,
      relatedInformation,
      tags,
      decisionDate,
      supersededBy,
      updatedAt,
    } = context;

    let content = `<h1>${title}</h1>`;

    // Document Information Section
    content += `
<h2>Document Information</h2>
<table class="wrapped">
  <colgroup>
    <col style="width: 200px;" />
    <col />
  </colgroup>
  <tbody>
    <tr>
      <td><strong>ADR ID</strong></td>
      <td>${adrId}</td>
    </tr>
    <tr>
      <td><strong>Status</strong></td>
      <td><span style="background-color: ${this.getStatusColor(
        status
      )}; padding: 2px 6px; border-radius: 3px;">${status}</span></td>
    </tr>
    <tr>
      <td><strong>Owner</strong></td>
      <td>${overview.owner}</td>
    </tr>
    <tr>
      <td><strong>Priority</strong></td>
      <td>${overview.priority}</td>
    </tr>
    <tr>
      <td><strong>Last Updated</strong></td>
      <td>${updatedAt.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      })}</td>
    </tr>`;

    if (decisionDate) {
      content += `
    <tr>
      <td><strong>Decision Date</strong></td>
      <td>${decisionDate.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      })}</td>
    </tr>`;
    }

    if (supersededBy) {
      content += `
    <tr>
      <td><strong>Superseded By</strong></td>
      <td>${supersededBy}</td>
    </tr>`;
    }

    content += `
  </tbody>
</table>`;

    // Overview Section
    content += `
<h2>Overview</h2>
<div class="panel" style="background-color: #f4f5f7; padding: 10px; border-left: 3px solid #0052CC;">
  <p>${overview.description}</p>
</div>

<h3>Business Drivers</h3>
<ul>
${overview.businessDrivers.map(driver => `  <li>${driver}</li>`).join('\n')}
</ul>

<h3>Strategic Alignment</h3>
<ul>
${overview.strategicAlignment
  .map(alignment => `  <li>${alignment}</li>`)
  .join('\n')}
</ul>`;

    if (overview.scope) {
      content += `
<h3>Scope</h3>
<p>${overview.scope}</p>`;
    }

    if (overview.contributors && overview.contributors.length > 0) {
      content += `
<h3>Contributors</h3>
<ul>
${overview.contributors
  .map(contributor => `  <li>${contributor}</li>`)
  .join('\n')}
</ul>`;
    }

    // Problem Statement Section
    content += `
<h2>Problem Statement</h2>

<h3>Need</h3>
<p>${problemStatement.need}</p>

<h3>Challenge</h3>
<p>${problemStatement.challenge}</p>

<h3>Decision Required</h3>
<p>${problemStatement.decisionRequired}</p>`;

    // Success Criteria
    if (problemStatement.successCriteria) {
      const successCriteria = problemStatement.successCriteria as Record<
        string,
        string | string[]
      >;
      const hasCriteria = Object.keys(successCriteria).length > 0;

      if (hasCriteria) {
        content += `
<h3>Success Criteria</h3>
<table class="wrapped">
  <colgroup>
    <col style="width: 200px;" />
    <col />
  </colgroup>
  <tbody>`;

        Object.entries(successCriteria).forEach(([key, value]) => {
          const label = key.charAt(0).toUpperCase() + key.slice(1);
          const displayValue = Array.isArray(value)
            ? value.map(item => `<li>${item}</li>`).join('')
            : value;

          content += `
    <tr>
      <td><strong>${label}</strong></td>
      <td>${
        Array.isArray(value) ? `<ul>${displayValue}</ul>` : displayValue
      }</td>
    </tr>`;
        });

        content += `
  </tbody>
</table>`;
      }
    }

    // Constraints
    if (problemStatement.constraints) {
      const constraints = problemStatement.constraints as Record<
        string,
        string | string[]
      >;
      const hasConstraints = Object.keys(constraints).length > 0;

      if (hasConstraints) {
        content += `
<h3>Constraints</h3>
<table class="wrapped">
  <colgroup>
    <col style="width: 200px;" />
    <col />
  </colgroup>
  <tbody>`;

        Object.entries(constraints).forEach(([key, value]) => {
          const label = key.charAt(0).toUpperCase() + key.slice(1);
          const displayValue = Array.isArray(value)
            ? value.map(item => `<li>${item}</li>`).join('')
            : value;

          content += `
    <tr>
      <td><strong>${label}</strong></td>
      <td>${
        Array.isArray(value) ? `<ul>${displayValue}</ul>` : displayValue
      }</td>
    </tr>`;
        });

        content += `
  </tbody>
</table>`;
      }
    }

    // Options Analysis Section
    content += `
<h2>Options Analysis</h2>`;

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
<ul>
${option.keyBenefits
  .map(benefit => `  <li style="color: green;">✓ ${benefit}</li>`)
  .join('\n')}
</ul>

<h4>Key Risks</h4>
<ul>
${option.keyRisks
  .map(risk => `  <li style="color: red;">⚠ ${risk}</li>`)
  .join('\n')}
</ul>`;
    });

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
      draft: '#dfe1e6',
      under_review: '#ff991f',
      approved: '#36b37e',
      rejected: '#de350b',
      superseded: '#6554c0',
    };
    return colorMap[status] || '#dfe1e6';
  }
}
