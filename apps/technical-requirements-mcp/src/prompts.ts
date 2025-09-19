export const prompts = [
  {
    name: 'define_feature_requirements',
    description:
      'Guide creation of comprehensive technical requirements for an entire feature',
    arguments: [
      {
        name: 'feature_name',
        description: 'Name of the feature to define requirements for',
        required: true,
      },
      {
        name: 'business_context',
        description: 'Business context and purpose of the feature',
        required: true,
      },
    ],
  },
  {
    name: 'analyze_feature_gaps',
    description:
      "Analyze a feature's technical requirements to identify missing specifications",
    arguments: [
      {
        name: 'requirement_id',
        description: 'ID of the technical requirement to analyze',
        required: true,
      },
    ],
  },
  {
    name: 'compare_features',
    description:
      'Compare requirements across multiple features to identify patterns and conflicts',
    arguments: [
      {
        name: 'requirement_ids',
        description: 'Array of requirement IDs to compare',
        required: true,
      },
    ],
  },
];

export function getPromptTemplate(
  name: string,
  args: Record<string, unknown>
): string {
  switch (name) {
    case 'define_feature_requirements':
      return `Create comprehensive technical requirements for the healthcare feature "${args.feature_name}" following our technical requirements template.

Business Context: ${args.business_context}

Generate a complete technical requirements document with the following sections:

## Metadata Table
Feature, Purpose, Target Release, Status, Technical Lead, Product Manager

## Problem & Solution Context
### Technical Problem Interpretation
- Business Problem: Technical interpretation of the business problem
- High-Level Technical Approach: Define high-level technical approach
- Key Technical Challenges: Identify key technical challenges
- Solution Architecture: Outline solution architecture

### Assumptions
- Focus on high-impact assumptions that affect technical design
- Include scope limitations and architectural constraints
- Limit to 1-2 critical assumptions maximum
- Focus on what is NOT included rather than what IS included

## Security & Authentication
### OAuth2 Scopes Table
Use SMART on FHIR scope patterns:
- patient/Resource.read, user/Resource.write, system/Resource.*
- One row per unique scope, multiple roles can share scopes

### Role-based Access Controls Table
- One row per control per user role
- Include User Role, Control Name, Data Resource, Access Level, Context Restrictions, Required Scope
- Use business roles from product requirements

## Service Dependencies & APIs
### Internal Service Dependencies Table
- Map each data need to FHIR endpoints
- Use actual FHIR REST API syntax (GET /fhir/Patient?name=Smith)
- Include terminology server operations for coding systems

### External System Integrations Tables
- Outgoing and Incoming endpoints
- Only include systems explicitly mentioned in feature requirements

### GraphQL Requirements Tables
- Required Queries and Mutations
- Map to FHIR operations vs Non-FHIR operations

## Healthcare Standards
### FHIR Resource Mapping Table
- Select FHIR resources comprehensively
- Use Task for workflow modeling
- Assume US Core unless custom profile needed

## Workflow & Orchestration
### Workflow Definitions Table
Focus on processes that require:
- Multi-person approval chains
- Span hours/days
- Complex state routing
- Human task queues
- Distributed rollback

### Decision Management (DMN Tables)
- Business rules and routing logic
- Include default actions

## Events
### Entity Lifecycle Events Tables
- FHIR-first approach using standard resources
- Use domain.resource.action naming pattern
- Include FHIRPath expressions for FHIR events
- Non-FHIR events only for exceptional cases

## UI Technical Requirements
### Screen and Component Tables
- Extract from product UI requirements
- Focus on components requiring >1 day development
- Include data elements and user actions

## Performance & Scale
### Performance Targets, Load Projections, Data Retention, Growth Projections Tables
- Set realistic P50/P99 targets
- Base projections on user volumes
- Use healthcare-specific retention guidelines (24 months PA, 10 years audit, 5 years patient data)

## Testing & Quality
### Test Scenarios in Gherkin format
- Happy path for each workflow
- Critical failure scenarios

### Production Smoke Tests Table
- 1-2 most critical workflows only

### Monitoring and Alerting Table
- Feature-specific metrics only

## Risks & Mitigations
### Technical Risks Table
- High/critical risks only
- Include Impact, Probability, Mitigation Strategy

## Open Questions & Requirements Validation
### Critical Architecture Questions Table
- Questions that significantly impact sizing or architecture decisions
- Include Impact on Architecture, Sizing Impact, Need By When

Follow the template guidelines exactly:
- Use tables with specified column headers
- Include only what's explicitly required
- Follow FHIR and healthcare standards
- Focus on actionable, implementable requirements
- Exclude audit/logging unless feature-specific`;

    case 'analyze_feature_gaps':
      return `Analyze the technical requirements document for requirement ID: ${args.requirement_id}

Review the requirements against our technical requirements template and identify gaps in these key areas:

## Template Compliance Analysis
Check if the following sections are complete and follow our guidelines:

### Metadata & Problem Context
- Is the technical problem interpretation clear?
- Are assumptions focused on what is NOT included?
- Are there too many assumptions (>2)?

### Security & Authentication
- Do OAuth2 scopes follow SMART on FHIR patterns?
- Are role-based access controls mapped to business roles?
- Is there one row per control per user role?

### Service Dependencies
- Are internal dependencies mapped to FHIR endpoints?
- Is FHIR REST API syntax used correctly?
- Are external integrations actually required vs internal FHIR calls?

### Healthcare Standards
- Are appropriate FHIR resources selected?
- Is Task resource used for workflow modeling?
- Are custom profiles justified vs US Core?

### Workflow & Orchestration
- Do workflows meet criteria (multi-person approval, spans time, etc.)?
- Are simple CRUD operations incorrectly captured as workflows?
- Are decision tables complete with defaults?

### Events
- Are FHIR lifecycle events used appropriately?
- Is domain.resource.action naming followed?
- Are non-FHIR events justified?

### UI Requirements
- Are components scoped appropriately (>1 day development)?
- Are data elements and user actions specified?

### Performance & Scale
- Are P50/P99 targets realistic?
- Are healthcare retention periods used (24mo PA, 10yr audit, 5yr patient)?
- Are growth projections based on user volumes?

### Testing
- Do test scenarios cover all workflows?
- Are smoke tests limited to 1-2 critical workflows?

### Risks & Open Questions
- Are only high/critical risks included?
- Do open questions significantly impact architecture/sizing?

## Gap Analysis Output
For each section, provide:
1. **Compliance Status**: Fully compliant, Partially compliant, Non-compliant
2. **Specific Gaps**: What is missing or incorrect
3. **Template Violations**: Where guidelines were not followed
4. **Priority**: High, Medium, Low based on impact to implementation
5. **Recommendations**: Specific actions to address gaps

Focus on actionable feedback that helps achieve template compliance and implementation readiness.`;

    case 'compare_features':
      return `Compare technical requirements across multiple features: ${(
        args.requirement_ids as string[]
      ).join(', ')}

Analyze these requirements documents to identify optimization opportunities and architectural consistency.

## Cross-Feature Analysis

### Security & Authentication Patterns
**OAuth2 Scope Reuse:**
- Which scopes are used across multiple features?
- Are scope patterns consistent (SMART on FHIR)?
- Opportunities for scope consolidation?

**Role-based Access Commonalities:**
- Which user roles appear across features?
- Are access control patterns consistent?
- Common data resources with different access levels?

### FHIR Resource Usage
**Shared FHIR Resources:**
- Which resources are used by multiple features?
- Are resource usage patterns consistent?
- Opportunities for shared profiles or extensions?

**Workflow Integration Points:**
- Do features use Task resources consistently for workflows?
- Common FHIR interaction patterns?
- Shared terminology server needs?

### Service Dependencies
**Internal Service Overlap:**
- Which FHIR endpoints are called by multiple features?
- Common service dependency patterns?
- Opportunities for shared service interfaces?

**External Integration Conflicts:**
- Do features integrate with the same external systems?
- Conflicting integration patterns or requirements?
- Opportunities for shared adapters?

### Event Architecture
**Event Publishing Patterns:**
- Which FHIR lifecycle events are published by multiple features?
- Consistent event naming conventions?
- Event consumer overlap between features?

**Event Flow Dependencies:**
- Do features consume each other's events?
- Circular dependencies or event chains?
- Missing event coordination?

### UI Component Reuse
**Shared Screen Components:**
- Common UI patterns across features?
- Reusable component opportunities?
- Consistent data element handling?

### Performance & Scalability
**Load Pattern Analysis:**
- Similar performance requirements?
- Overlapping peak usage times?
- Shared infrastructure needs?

**Data Growth Coordination:**
- Related data growth projections?
- Shared storage requirements?
- Coordinated retention policies?

## Optimization Recommendations

### Architecture Consolidation
- Shared service interfaces to implement
- Common FHIR profiles to develop
- Unified event schemas to design

### Integration Streamlining
- External adapters that can be shared
- OAuth2 scope rationalization opportunities
- Common security pattern adoption

### Development Efficiency
- Reusable UI components to extract
- Shared workflow patterns to standardize
- Common testing approaches to adopt

### Risk Mitigation
- Cross-feature dependencies to manage
- Integration conflicts to resolve
- Resource contention to address

## Implementation Sequencing
Recommend optimal implementation order considering:
- Feature dependencies identified
- Shared component development priorities
- Risk mitigation requirements
- Resource optimization benefits

Focus on concrete, actionable recommendations that reduce development effort and improve architectural consistency.`;

    default:
      throw new Error(`Unknown prompt: ${name}`);
  }
}
