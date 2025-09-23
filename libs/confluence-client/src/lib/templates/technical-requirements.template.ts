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

    let content = `<h1>${title} - Technical Requirements</h1>`;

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
      <td><strong>Document Version</strong></td>
      <td>${metadata?.['version'] || '1.0'}</td>
    </tr>
    <tr>
      <td><strong>Last Updated</strong></td>
      <td>${new Date().toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      })}</td>
    </tr>
    <tr>
      <td><strong>Author</strong></td>
      <td>${metadata?.['author'] || 'Principal Architect Service'}</td>
    </tr>
    <tr>
      <td><strong>Status</strong></td>
      <td><span style="background-color: rgb(255, 230, 102); padding: 2px 6px; border-radius: 3px;">${
        metadata?.['status'] || 'Draft'
      }</span></td>
    </tr>
  </tbody>
</table>`;

    // Executive Summary
    if (description) {
      content += `
<h2>Executive Summary</h2>
<div class="panel" style="background-color: #f4f5f7; padding: 10px; border-left: 3px solid #0052CC;">
  <p>${description}</p>
</div>`;
    }

    // Business Context
    content += `
<h2>Business Context</h2>
<h3>Problem Statement</h3>
<p>This section describes the business problem or opportunity that this technical solution addresses.</p>

<h3>Business Objectives</h3>
<ul>
  <li>Improve operational efficiency</li>
  <li>Enhance user experience</li>
  <li>Ensure regulatory compliance</li>
  <li>Reduce processing time</li>
</ul>

<h3>Success Criteria</h3>
<ul>
  <li>Measurable improvement in processing time</li>
  <li>Reduction in manual errors</li>
  <li>Increased user satisfaction scores</li>
  <li>Compliance with regulatory requirements</li>
</ul>`;

    // Scope and Assumptions
    content += `
<h2>Scope and Assumptions</h2>
<h3>In Scope</h3>
<ul>
  <li>Core functionality implementation</li>
  <li>Integration with existing systems</li>
  <li>User interface development</li>
  <li>Security implementation</li>
</ul>

<h3>Out of Scope</h3>
<ul>
  <li>Legacy system migration</li>
  <li>Third-party system modifications</li>
  <li>Infrastructure provisioning</li>
</ul>

<h3>Assumptions</h3>
<ul>
  <li>Existing infrastructure can support new requirements</li>
  <li>Required APIs are available and stable</li>
  <li>Security policies are defined and approved</li>
</ul>`;

    // Functional Requirements
    if (functionalRequirements && functionalRequirements.length > 0) {
      content += `
<h2>Functional Requirements</h2>
<p>The following table outlines the functional requirements for this system:</p>
<table class="wrapped">
  <colgroup>
    <col style="width: 80px;" />
    <col style="width: 400px;" />
    <col style="width: 100px;" />
    <col style="width: 100px;" />
    <col style="width: 120px;" />
  </colgroup>
  <thead>
    <tr style="background-color: #f4f5f7;">
      <th><strong>ID</strong></th>
      <th><strong>Requirement</strong></th>
      <th><strong>Priority</strong></th>
      <th><strong>Status</strong></th>
      <th><strong>Acceptance Criteria</strong></th>
    </tr>
  </thead>
  <tbody>`;

      functionalRequirements.forEach((req, index) => {
        const priority = req.priority || 'Medium';
        const status = req.status || 'Draft';
        const priorityColor =
          priority === 'High'
            ? '#DE350B'
            : priority === 'Medium'
            ? '#FF8B00'
            : '#00875A';
        const statusColor =
          status === 'Approved'
            ? '#00875A'
            : status === 'Review'
            ? '#FF8B00'
            : '#97A0AF';

        content += `
    <tr>
      <td><strong>FR-${String(index + 1).padStart(3, '0')}</strong></td>
      <td>${req.description || req.requirement || 'No description'}</td>
      <td><span style="background-color: ${priorityColor}; color: white; padding: 2px 6px; border-radius: 3px;">${priority}</span></td>
      <td><span style="background-color: ${statusColor}; color: white; padding: 2px 6px; border-radius: 3px;">${status}</span></td>
      <td>${req.acceptanceCriteria || 'TBD'}</td>
    </tr>`;
      });

      content += `
  </tbody>
</table>`;
    }

    // Non-Functional Requirements
    if (nonFunctionalRequirements && nonFunctionalRequirements.length > 0) {
      content += `
<h2>Non-Functional Requirements</h2>
<p>The following table outlines the non-functional requirements for this system:</p>
<table class="wrapped">
  <colgroup>
    <col style="width: 80px;" />
    <col style="width: 120px;" />
    <col style="width: 300px;" />
    <col style="width: 150px;" />
    <col style="width: 150px;" />
  </colgroup>
  <thead>
    <tr style="background-color: #f4f5f7;">
      <th><strong>ID</strong></th>
      <th><strong>Category</strong></th>
      <th><strong>Requirement</strong></th>
      <th><strong>Target Value</strong></th>
      <th><strong>Measurement Method</strong></th>
    </tr>
  </thead>
  <tbody>`;

      nonFunctionalRequirements.forEach((req, index) => {
        content += `
    <tr>
      <td><strong>NFR-${String(index + 1).padStart(3, '0')}</strong></td>
      <td><span style="background-color: #0052CC; color: white; padding: 2px 6px; border-radius: 3px;">${
        req.category || 'General'
      }</span></td>
      <td>${req.description || req.requirement || 'No description'}</td>
      <td>${req.targetValue || req.value || 'TBD'}</td>
      <td>${req.measurementMethod || 'TBD'}</td>
    </tr>`;
      });

      content += `
  </tbody>
</table>`;
    }

    // Technical Architecture
    if (technicalSpecs) {
      content += `
<h2>Technical Architecture</h2>`;

      if (technicalSpecs.architecture) {
        content += `
<h3>System Architecture Overview</h3>
<div class="panel" style="background-color: #f4f5f7; padding: 10px;">
  <p>${technicalSpecs.architecture}</p>
</div>`;
      }

      // Component Overview
      content += `
<h3>Component Overview</h3>
<table class="wrapped">
  <colgroup>
    <col style="width: 200px;" />
    <col style="width: 300px;" />
    <col style="width: 200px;" />
  </colgroup>
  <thead>
    <tr style="background-color: #f4f5f7;">
      <th><strong>Component</strong></th>
      <th><strong>Description</strong></th>
      <th><strong>Technology</strong></th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Frontend Application</td>
      <td>User interface for form interactions</td>
      <td>React/Angular/Vue.js</td>
    </tr>
    <tr>
      <td>API Gateway</td>
      <td>Request routing and authentication</td>
      <td>Kong/AWS API Gateway</td>
    </tr>
    <tr>
      <td>Application Server</td>
      <td>Business logic processing</td>
      <td>Node.js/Java/Python</td>
    </tr>
    <tr>
      <td>Database</td>
      <td>Data persistence layer</td>
      <td>PostgreSQL/MongoDB</td>
    </tr>
  </tbody>
</table>`;

      if (
        technicalSpecs.technologies &&
        technicalSpecs.technologies.length > 0
      ) {
        content += `
<h3>Technology Stack</h3>
<ul>`;
        technicalSpecs.technologies.forEach((tech: string) => {
          content += `  <li><strong>${tech}</strong></li>`;
        });
        content += `
</ul>`;
      }

      if (
        technicalSpecs.dependencies &&
        technicalSpecs.dependencies.length > 0
      ) {
        content += `
<h3>External Dependencies</h3>
<table class="wrapped">
  <thead>
    <tr style="background-color: #f4f5f7;">
      <th><strong>Dependency</strong></th>
      <th><strong>Type</strong></th>
      <th><strong>Criticality</strong></th>
    </tr>
  </thead>
  <tbody>`;

        technicalSpecs.dependencies.forEach((dep: string) => {
          content += `
    <tr>
      <td>${dep}</td>
      <td>External Service</td>
      <td><span style="background-color: #FF8B00; color: white; padding: 2px 6px; border-radius: 3px;">Medium</span></td>
    </tr>`;
        });

        content += `
  </tbody>
</table>`;
      }

      if (technicalSpecs.constraints && technicalSpecs.constraints.length > 0) {
        content += `
<h3>Technical Constraints</h3>
<div class="panel" style="background-color: #FFEBE6; padding: 10px; border-left: 3px solid #DE350B;">
  <ul>`;
        technicalSpecs.constraints.forEach((constraint: string) => {
          content += `    <li>${constraint}</li>`;
        });
        content += `
  </ul>
</div>`;
      }
    }

    // Security Requirements
    content += `
<h2>Security Requirements</h2>
<h3>Authentication & Authorization</h3>
<ul>
  <li>Multi-factor authentication for administrative access</li>
  <li>Role-based access control (RBAC)</li>
  <li>Session management and timeout policies</li>
</ul>

<h3>Data Protection</h3>
<ul>
  <li>Encryption at rest and in transit</li>
  <li>PII data handling compliance</li>
  <li>Audit logging for all data access</li>
</ul>

<h3>Network Security</h3>
<ul>
  <li>HTTPS/TLS 1.3 for all communications</li>
  <li>API rate limiting and throttling</li>
  <li>Input validation and sanitization</li>
</ul>`;

    // Testing Strategy
    content += `
<h2>Testing Strategy</h2>
<table class="wrapped">
  <thead>
    <tr style="background-color: #f4f5f7;">
      <th><strong>Test Type</strong></th>
      <th><strong>Scope</strong></th>
      <th><strong>Tools</strong></th>
      <th><strong>Coverage Target</strong></th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Unit Testing</td>
      <td>Individual components and functions</td>
      <td>Jest, Mocha, JUnit</td>
      <td>90%</td>
    </tr>
    <tr>
      <td>Integration Testing</td>
      <td>Component interactions</td>
      <td>Postman, REST Assured</td>
      <td>80%</td>
    </tr>
    <tr>
      <td>End-to-End Testing</td>
      <td>Complete user workflows</td>
      <td>Cypress, Selenium</td>
      <td>Critical paths</td>
    </tr>
    <tr>
      <td>Performance Testing</td>
      <td>Load and stress testing</td>
      <td>JMeter, LoadRunner</td>
      <td>SLA compliance</td>
    </tr>
    <tr>
      <td>Security Testing</td>
      <td>Vulnerability assessment</td>
      <td>OWASP ZAP, Burp Suite</td>
      <td>Zero critical issues</td>
    </tr>
  </tbody>
</table>`;

    // Implementation Plan
    content += `
<h2>Implementation Plan</h2>
<h3>Development Phases</h3>
<table class="wrapped">
  <thead>
    <tr style="background-color: #f4f5f7;">
      <th><strong>Phase</strong></th>
      <th><strong>Duration</strong></th>
      <th><strong>Deliverables</strong></th>
      <th><strong>Dependencies</strong></th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Phase 1: Foundation</td>
      <td>2-3 weeks</td>
      <td>Core infrastructure, basic API</td>
      <td>Environment setup</td>
    </tr>
    <tr>
      <td>Phase 2: Core Features</td>
      <td>4-6 weeks</td>
      <td>Main functionality implementation</td>
      <td>Phase 1 completion</td>
    </tr>
    <tr>
      <td>Phase 3: Integration</td>
      <td>2-3 weeks</td>
      <td>External system integration</td>
      <td>API availability</td>
    </tr>
    <tr>
      <td>Phase 4: Testing & Deployment</td>
      <td>2-3 weeks</td>
      <td>System testing, production deployment</td>
      <td>All features complete</td>
    </tr>
  </tbody>
</table>`;

    // Risk Assessment
    content += `
<h2>Risk Assessment</h2>
<table class="wrapped">
  <thead>
    <tr style="background-color: #f4f5f7;">
      <th><strong>Risk</strong></th>
      <th><strong>Impact</strong></th>
      <th><strong>Probability</strong></th>
      <th><strong>Mitigation Strategy</strong></th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>External API unavailability</td>
      <td><span style="background-color: #DE350B; color: white; padding: 2px 6px; border-radius: 3px;">High</span></td>
      <td><span style="background-color: #FF8B00; color: white; padding: 2px 6px; border-radius: 3px;">Medium</span></td>
      <td>Implement circuit breakers and fallback mechanisms</td>
    </tr>
    <tr>
      <td>Performance bottlenecks</td>
      <td><span style="background-color: #FF8B00; color: white; padding: 2px 6px; border-radius: 3px;">Medium</span></td>
      <td><span style="background-color: #FF8B00; color: white; padding: 2px 6px; border-radius: 3px;">Medium</span></td>
      <td>Load testing and performance monitoring</td>
    </tr>
    <tr>
      <td>Security vulnerabilities</td>
      <td><span style="background-color: #DE350B; color: white; padding: 2px 6px; border-radius: 3px;">High</span></td>
      <td><span style="background-color: #00875A; color: white; padding: 2px 6px; border-radius: 3px;">Low</span></td>
      <td>Security reviews and penetration testing</td>
    </tr>
  </tbody>
</table>`;

    // Appendices
    if (metadata) {
      content += `
<h2>Appendices</h2>
<h3>Document Metadata</h3>
<table class="wrapped">
  <thead>
    <tr style="background-color: #f4f5f7;">
      <th><strong>Property</strong></th>
      <th><strong>Value</strong></th>
    </tr>
  </thead>
  <tbody>`;

      Object.entries(metadata).forEach(([key, value]) => {
        content += `
    <tr>
      <td><strong>${key}</strong></td>
      <td>${value}</td>
    </tr>`;
      });

      content += `
  </tbody>
</table>`;
    }

    // Footer
    content += `
<hr />
<div style="text-align: center; font-style: italic; color: #666; margin-top: 20px;">
  <p>This document was generated automatically from the Principal Architect Service on ${new Date().toLocaleDateString(
    'en-US',
    {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }
  )}.</p>
  <p>For questions or updates, please contact the Principal Architect team.</p>
</div>`;

    return content;
  }

  static generateTitle(context: TemplateContext): string {
    const timestamp = new Date().toISOString().split('T')[0];
    return `${context.title} - Technical Requirements (${timestamp})`;
  }
}
