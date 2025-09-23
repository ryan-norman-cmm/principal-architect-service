import type { TemplateContext } from '../types/confluence.types';

export class TechnicalRequirementsTemplate {
  static generate(context: TemplateContext): string {
    const {
      title,
      description,
      functionalRequirements,
      nonFunctionalRequirements,
      technicalSpecs,
      metadata,
    } = context;

    let content = `<h1>${title}</h1>`;

    if (description) {
      content += `
<h2>Overview</h2>
<p>${description}</p>`;
    }

    if (functionalRequirements && functionalRequirements.length > 0) {
      content += `
<h2>Functional Requirements</h2>
<table>
  <tr>
    <th>ID</th>
    <th>Requirement</th>
    <th>Priority</th>
    <th>Status</th>
  </tr>`;

      functionalRequirements.forEach((req, index) => {
        content += `
  <tr>
    <td>FR-${String(index + 1).padStart(3, '0')}</td>
    <td>${req.description || req.requirement || 'No description'}</td>
    <td>${req.priority || 'Medium'}</td>
    <td>${req.status || 'Draft'}</td>
  </tr>`;
      });

      content += `
</table>`;
    }

    if (nonFunctionalRequirements && nonFunctionalRequirements.length > 0) {
      content += `
<h2>Non-Functional Requirements</h2>
<table>
  <tr>
    <th>ID</th>
    <th>Category</th>
    <th>Requirement</th>
    <th>Target Value</th>
  </tr>`;

      nonFunctionalRequirements.forEach((req, index) => {
        content += `
  <tr>
    <td>NFR-${String(index + 1).padStart(3, '0')}</td>
    <td>${req.category || 'General'}</td>
    <td>${req.description || req.requirement || 'No description'}</td>
    <td>${req.targetValue || req.value || 'TBD'}</td>
  </tr>`;
      });

      content += `
</table>`;
    }

    if (technicalSpecs) {
      content += `
<h2>Technical Specifications</h2>`;

      if (technicalSpecs.architecture) {
        content += `
<h3>Architecture</h3>
<p>${technicalSpecs.architecture}</p>`;
      }

      if (
        technicalSpecs.technologies &&
        technicalSpecs.technologies.length > 0
      ) {
        content += `
<h3>Technologies</h3>
<ul>`;
        technicalSpecs.technologies.forEach((tech: string) => {
          content += `<li>${tech}</li>`;
        });
        content += `
</ul>`;
      }

      if (technicalSpecs.constraints && technicalSpecs.constraints.length > 0) {
        content += `
<h3>Constraints</h3>
<ul>`;
        technicalSpecs.constraints.forEach((constraint: string) => {
          content += `<li>${constraint}</li>`;
        });
        content += `
</ul>`;
      }

      if (
        technicalSpecs.dependencies &&
        technicalSpecs.dependencies.length > 0
      ) {
        content += `
<h3>Dependencies</h3>
<ul>`;
        technicalSpecs.dependencies.forEach((dep: string) => {
          content += `<li>${dep}</li>`;
        });
        content += `
</ul>`;
      }
    }

    if (metadata) {
      content += `
<h2>Metadata</h2>
<table>
  <tr>
    <th>Property</th>
    <th>Value</th>
  </tr>`;

      Object.entries(metadata).forEach(([key, value]) => {
        content += `
  <tr>
    <td>${key}</td>
    <td>${value}</td>
  </tr>`;
      });

      content += `
</table>`;
    }

    content += `
<p><em>Document generated automatically from technical requirements on ${new Date().toLocaleDateString()}</em></p>`;

    return content;
  }

  static generateTitle(context: TemplateContext): string {
    const timestamp = new Date().toISOString().split('T')[0];
    return `${context.title} - Technical Requirements (${timestamp})`;
  }
}
