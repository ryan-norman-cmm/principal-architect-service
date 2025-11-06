# Data Model: Technical Requirements to ADF Mapping

## Overview

This document defines the structural mapping between the `technical-requirements.schema.json` and Atlassian Document Format (ADF) for publishing technical requirement specifications to Confluence. The mapping follows established patterns from the codebase to ensure consistency, readability, and maintainability across all published technical requirements.

The 13 major sections of the schema are organized into a hierarchical ADF document with H1 (feature title), H2 (major sections), and H3 (subsections) for optimal navigation and TOC generation. Complex data structures (especially arrays with 20+ items) use chunked tables organized by logical groupings with conditional rendering for empty arrays.

---

## Document Structure and Hierarchy

### Heading Hierarchy

```
H1: "Technical Requirements: {feature}"
├── H2: "Metadata & Status"
├── H2: "Assumptions"
├── H2: "Problem & Solution Context"
├── H2: "Security & Authentication"
│   ├── H3: "OAuth2 Scopes"
│   └── H3: "Role-Based Access Controls"
├── H2: "Service Dependencies"
│   ├── H3: "Internal Services"
│   ├── H3: "External Integrations"
│   │   ├── H4: "Outgoing Endpoints"
│   │   └── H4: "Incoming Endpoints"
│   └── H3: "GraphQL Requirements"
│       ├── H4: "Queries"
│       └── H4: "Mutations"
├── H2: "Healthcare Standards"
│   └── H3: "FHIR Resource Mapping"
├── H2: "Workflow Orchestration"
│   ├── H3: "Workflow Inventory"
│   ├── H3: "Detailed Workflows"
│   └── H3: "Decision Tables"
├── H2: "Events & Notifications"
│   └── H3: "Entity Lifecycle Events"
├── H2: "UI Technical Requirements"
│   ├── H3: "Screen Specifications"
│   ├── H3: "Component Specifications"
│   ├── H3: "Notification Specifications"
│   └── H3: "Generated Documents"
├── H2: "Performance & Scalability"
│   ├── H3: "Performance Targets"
│   ├── H3: "Load Projections"
│   ├── H3: "Data Retention"
│   └── H3: "Growth Projections"
├── H2: "Testing & Quality"
│   ├── H3: "Test Scenarios"
│   ├── H3: "Production Smoke Tests"
│   └── H3: "Monitoring & Alerting"
├── H2: "Risks & Mitigations"
│   └── H3: "Technical Risks"
└── H2: "Open Questions"
    └── H3: "Architecture Questions"
```

---

## Section Mappings

### 1. Metadata Section

**Source**: `metadata` object from schema
**Required Fields**: feature, purpose, targetRelease, status, created, technicalLead, productManager
**Optional Fields**: businessRulesDocument, productRequirements, approved

**ADF Structure**:

- H1: "Technical Requirements: {metadata.feature}"
- Info Panel with status badge
- Document metadata in table format

**Rendering Algorithm**:

1. Create H1 heading with feature name
2. Add panel element with status badge (Draft/Review/Approved/Final)
3. Build info table with 2 columns: field name and value
4. Add rule separator

**Example Mapping**:

| Schema Field            | ADF Element      | Format                                                                            |
| ----------------------- | ---------------- | --------------------------------------------------------------------------------- |
| `feature`               | H1 text          | Plain text                                                                        |
| `purpose`               | Info panel       | Plain text                                                                        |
| `targetRelease`         | Info panel       | Plain text                                                                        |
| `status`                | Info panel badge | Status badge (color: green for Approved, yellow for Draft/Review, blue for Final) |
| `created`               | Info panel       | ISO 8601 date                                                                     |
| `technicalLead`         | Info panel       | Plain text                                                                        |
| `productManager`        | Info panel       | Plain text                                                                        |
| `businessRulesDocument` | Info panel link  | Hyperlink (if not null)                                                           |
| `productRequirements`   | Info panel link  | Hyperlink (if not null)                                                           |
| `approved`              | Info panel       | ISO 8601 date (if not null)                                                       |

**Example JSON Input**:

```json
{
  "metadata": {
    "feature": "Confluence Publisher Service",
    "purpose": "Enable technical teams to publish requirement specs to Confluence",
    "targetRelease": "Q2 2025",
    "businessRulesDocument": "https://confluence.corp/wiki/display/DOC/BR-2501",
    "productRequirements": "https://confluence.corp/wiki/display/DOC/PR-2501",
    "status": "Review",
    "created": "2025-01-15",
    "approved": "2025-01-20",
    "technicalLead": "John Smith",
    "productManager": "Jane Doe"
  }
}
```

**Example ADF Output**:

```typescript
builder.heading(1, 'Technical Requirements: Confluence Publisher Service');
builder.panel('info', p => {
  p.paragraph(para => {
    para
      .text('Purpose: ')
      .bold('Enable technical teams to publish requirement specs to Confluence')
      .hardBreak()
      .text('Target Release: ')
      .bold('Q2 2025')
      .hardBreak()
      .text('Status: ');
    para.status('Review', 'yellow');
    para
      .hardBreak()
      .text('Created: ')
      .bold('2025-01-15')
      .hardBreak()
      .text('Approved: ')
      .bold('2025-01-20')
      .hardBreak()
      .text('Technical Lead: ')
      .bold('John Smith')
      .hardBreak()
      .text('Product Manager: ')
      .bold('Jane Doe')
      .hardBreak()
      .text('Business Rules: ')
      .link('BR-2501', 'https://confluence.corp/wiki/display/DOC/BR-2501')
      .hardBreak()
      .text('Product Requirements: ')
      .link('PR-2501', 'https://confluence.corp/wiki/display/DOC/PR-2501');
  });
});
builder.rule();
```

---

### 2. Assumptions Section

**Source**: `assumptions` array
**Array Items**: String (assumption statement)

**ADF Structure**:

- H2: "Assumptions"
- Conditional check: if `assumptions.length === 0`, show "No assumptions documented."
- Else: Bulleted list of assumptions

**Rendering Algorithm**:

1. Create H2 heading
2. Check if array is empty
3. If empty: add paragraph "No assumptions documented."
4. If populated: create bullet list
5. Add rule separator

**Example Mapping**:

| Schema Element | ADF Element       | Format     |
| -------------- | ----------------- | ---------- |
| Array items    | Bullet list items | Plain text |

**Example JSON Input**:

```json
{
  "assumptions": [
    "FHIR R4 baseline is available and stable",
    "OAuth2 authentication is already implemented",
    "Healthcare provider network has minimum 10 Mbps connectivity",
    "Data classification follows HIPAA requirements"
  ]
}
```

**Example ADF Output**:

```typescript
builder.heading(2, 'Assumptions');
if (assumptions.length === 0) {
  builder.paragraph('No assumptions documented.');
} else {
  builder.bulletList(list => {
    assumptions.forEach(assumption => {
      list.item(assumption);
    });
  });
}
builder.rule();
```

---

### 3. Problem & Solution Context Section

**Source**: `problemSolutionContext` object
**Required Fields**: businessProblem, highLevelTechnicalApproach, keyTechnicalChallenges, solutionArchitecture

**ADF Structure**:

- H2: "Problem & Solution Context"
- Four subsections (H3) with plain text descriptions

**Rendering Algorithm**:

1. Create H2 heading
2. For each of the 4 required fields:
   - Create H3 subheading from field label (formatted as title case)
   - Add paragraph with field value
3. Add rule separator

**Example Mapping**:

| Schema Field                 | ADF Element    | Format     |
| ---------------------------- | -------------- | ---------- |
| `businessProblem`            | H3 + paragraph | Plain text |
| `highLevelTechnicalApproach` | H3 + paragraph | Plain text |
| `keyTechnicalChallenges`     | H3 + paragraph | Plain text |
| `solutionArchitecture`       | H3 + paragraph | Plain text |

**Example JSON Input**:

```json
{
  "problemSolutionContext": {
    "businessProblem": "Technical teams struggle to maintain synchronized specifications across multiple documentation systems, leading to outdated requirement documents and poor coordination.",
    "highLevelTechnicalApproach": "Build a service that transforms structured technical requirement schemas into Confluence ADF documents, enabling automated publishing with real-time sync.",
    "keyTechnicalChallenges": "Complex table rendering for large datasets, maintaining schema consistency, handling FHIR compliance, secure Confluence API integration.",
    "solutionArchitecture": "NestJS microservice with schema validation layer, ADF mapper, and Confluence client integration. Supports REST API for external trigger, async processing via event queue."
  }
}
```

**Example ADF Output**:

```typescript
builder.heading(2, 'Problem & Solution Context');

builder.heading(3, 'Business Problem');
builder.paragraph(context.businessProblem);

builder.heading(3, 'High Level Technical Approach');
builder.paragraph(context.highLevelTechnicalApproach);

builder.heading(3, 'Key Technical Challenges');
builder.paragraph(context.keyTechnicalChallenges);

builder.heading(3, 'Solution Architecture');
builder.paragraph(context.solutionArchitecture);

builder.rule();
```

---

### 4. Security & Authentication Section

**Source**: `securityAuthentication` object
**Subsections**: OAuth2 Scopes, Role-Based Access Controls

#### 4.1 OAuth2 Scopes

**Source**: `securityAuthentication.oauth2Scopes` array
**Array Item Structure**: `{ scope: string, purpose: string, userRoles: string[] }`
**Pattern**: SMART on FHIR scope format (e.g., `patient/Observation.read`)

**ADF Structure**:

- H3: "OAuth2 Scopes"
- Conditional check: if array is empty, show "No OAuth2 scopes defined."
- Else: 3-column table (Scope | Purpose | User Roles)
- If table exceeds 30 rows: chunk into groups with summary table at top

**Rendering Algorithm**:

```typescript
// If < 30 rows: single table
if (scopes.length <= 30) {
  builder.table(t => {
    t.row(r => {
      r.header('Scope', { background: '#deebff' });
      r.header('Purpose', { background: '#deebff' });
      r.header('User Roles', { background: '#deebff' });
    });
    scopes.forEach(scope => {
      t.row(r => {
        r.cell(p => p.code(scope.scope));
        r.cell(scope.purpose);
        r.cell(scope.userRoles.join(', '));
      });
    });
  });
} else {
  // If >= 30 rows: chunk by provider/resource type
  const grouped = groupScopesByResourceType(scopes);
  builder.table(t => {
    t.row(r => {
      r.header('Resource Type', { background: '#deebff' });
      r.header('Scope Count', { background: '#deebff' });
    });
    Object.entries(grouped).forEach(([resourceType, items]) => {
      t.row(r => {
        r.cell(resourceType);
        r.cell(String(items.length));
      });
    });
  });
  Object.entries(grouped).forEach(([resourceType, items]) => {
    builder.heading(4, `${resourceType} Scopes`);
    builder.table(t => {
      /* scopes table */
    });
  });
}
```

**Example Mapping**:

| Schema Field | ADF Element | Format                     |
| ------------ | ----------- | -------------------------- |
| `scope`      | Table cell  | Inline code                |
| `purpose`    | Table cell  | Plain text                 |
| `userRoles`  | Table cell  | Comma-separated plain text |

**Example JSON Input**:

```json
{
  "oauth2Scopes": [
    {
      "scope": "patient/Patient.read",
      "purpose": "Read patient demographics",
      "userRoles": ["Provider", "Admin", "Care Coordinator"]
    },
    {
      "scope": "patient/Observation.read",
      "purpose": "Read clinical observations",
      "userRoles": ["Provider", "Care Coordinator"]
    },
    {
      "scope": "patient/Medication.write",
      "purpose": "Create/update medication records",
      "userRoles": ["Pharmacist", "Provider"]
    }
  ]
}
```

**Example ADF Output**:

```typescript
builder.heading(3, 'OAuth2 Scopes');

if (scopes.length === 0) {
  builder.paragraph('No OAuth2 scopes defined.');
} else {
  builder.table(t => {
    t.row(r => {
      r.header('Scope', { background: '#deebff' });
      r.header('Purpose', { background: '#deebff' });
      r.header('User Roles', { background: '#deebff' });
    });
    scopes.forEach(scope => {
      t.row(r => {
        r.cell(p => p.code(scope.scope));
        r.cell(scope.purpose);
        r.cell(scope.userRoles.join(', '));
      });
    });
  });
}
```

#### 4.2 Role-Based Access Controls

**Source**: `securityAuthentication.roleBasedAccessControls` array
**Array Item Structure**: `{ userRole: string, controlName: string, dataResource: string, accessLevel: "Read" | "Write" | "Full", contextRestrictions: string, requiredScope: string }`

**ADF Structure**:

- H3: "Role-Based Access Controls"
- Conditional check: if array is empty, show "No RBAC rules defined."
- Else: 6-column table with optional row coloring for access levels

**Rendering Algorithm**:

```typescript
builder.heading(3, 'Role-Based Access Controls');

if (rbac.length === 0) {
  builder.paragraph('No RBAC rules defined.');
} else {
  builder.table(t => {
    t.row(r => {
      r.header('User Role', { background: '#deebff' });
      r.header('Control Name', { background: '#deebff' });
      r.header('Data Resource', { background: '#deebff' });
      r.header('Access Level', { background: '#deebff' });
      r.header('Context Restrictions', { background: '#deebff' });
      r.header('Required Scope', { background: '#deebff' });
    });
    rbac.forEach(control => {
      const levelColor = control.accessLevel === 'Full' ? '#e3fcef' : '#fffae6';
      t.row(r => {
        r.cell(control.userRole);
        r.cell(control.controlName);
        r.cell(p => p.code(control.dataResource));
        r.cell(control.accessLevel);
        r.cell(control.contextRestrictions);
        r.cell(p => p.code(control.requiredScope));
      });
    });
  });
}
```

**Example Mapping**:

| Schema Field          | ADF Element | Format                               |
| --------------------- | ----------- | ------------------------------------ |
| `userRole`            | Table cell  | Plain text                           |
| `controlName`         | Table cell  | Plain text                           |
| `dataResource`        | Table cell  | Inline code                          |
| `accessLevel`         | Table cell  | Plain text (enum: Read, Write, Full) |
| `contextRestrictions` | Table cell  | Plain text                           |
| `requiredScope`       | Table cell  | Inline code                          |

**Example JSON Input**:

```json
{
  "roleBasedAccessControls": [
    {
      "userRole": "Provider",
      "controlName": "Read Own Patients",
      "dataResource": "Patient",
      "accessLevel": "Read",
      "contextRestrictions": "Only records where provider is primary care physician",
      "requiredScope": "patient/Patient.read"
    },
    {
      "userRole": "Pharmacist",
      "controlName": "Update Medications",
      "dataResource": "Medication",
      "accessLevel": "Write",
      "contextRestrictions": "Only for prescribed medications within system",
      "requiredScope": "patient/Medication.write"
    }
  ]
}
```

**Example ADF Output**:

```typescript
builder.heading(3, 'Role-Based Access Controls');

if (rbac.length === 0) {
  builder.paragraph('No RBAC rules defined.');
} else {
  builder.table(t => {
    t.row(r => {
      r.header('User Role', { background: '#deebff' });
      r.header('Control Name', { background: '#deebff' });
      r.header('Data Resource', { background: '#deebff' });
      r.header('Access Level', { background: '#deebff' });
      r.header('Context Restrictions', { background: '#deebff' });
      r.header('Required Scope', { background: '#deebff' });
    });
    rbac.forEach(control => {
      t.row(r => {
        r.cell(control.userRole);
        r.cell(control.controlName);
        r.cell(p => p.code(control.dataResource));
        r.cell(control.accessLevel);
        r.cell(control.contextRestrictions);
        r.cell(p => p.code(control.requiredScope));
      });
    });
  });
}
```

---

### 5. Service Dependencies Section

**Source**: `serviceDependencies` object
**Subsections**: Internal Services, External Integrations (outgoing/incoming), GraphQL Requirements

#### 5.1 Internal Services

**Source**: `serviceDependencies.internalServices` array
**Array Item**: `{ service: string, fhirEndpoint: string, purpose: string }`

**ADF Structure**:

- H3: "Internal Services"
- Conditional check: if empty, show "No internal service dependencies."
- Else: 3-column table

**Example Mapping**:

| Schema Field   | ADF Element | Format      |
| -------------- | ----------- | ----------- |
| `service`      | Table cell  | Plain text  |
| `fhirEndpoint` | Table cell  | Inline code |
| `purpose`      | Table cell  | Plain text  |

**Example JSON Input**:

```json
{
  "internalServices": [
    {
      "service": "Patient Registry Service",
      "fhirEndpoint": "GET /fhir/Patient/{id}",
      "purpose": "Retrieve patient demographic data"
    },
    {
      "service": "Clinical Data Service",
      "fhirEndpoint": "POST /fhir/Observation",
      "purpose": "Store clinical observations and vital signs"
    }
  ]
}
```

**Example ADF Output**:

```typescript
builder.heading(3, 'Internal Services');

if (internalServices.length === 0) {
  builder.paragraph('No internal service dependencies.');
} else {
  builder.table(t => {
    t.row(r => {
      r.header('Service', { background: '#deebff' });
      r.header('FHIR Endpoint', { background: '#deebff' });
      r.header('Purpose', { background: '#deebff' });
    });
    internalServices.forEach(service => {
      t.row(r => {
        r.cell(service.service);
        r.cell(p => p.code(service.fhirEndpoint));
        r.cell(service.purpose);
      });
    });
  });
}
```

#### 5.2 External Integrations

**Source**: `serviceDependencies.externalIntegrations.outgoingEndpoints` and `.incomingEndpoints` arrays

**Outgoing Endpoints**:

**Array Item**: `{ system: string, endpoint: string, type: "External" | "Acquisition" | "Legacy", apiType: "REST" | "Kafka" | "GraphQL" | "SOAP", authentication: string, purpose: string }`

**ADF Structure**:

- H4: "Outgoing Endpoints"
- Conditional check: if empty, show "No outgoing integrations."
- Else: 6-column table

**Example Mapping**:

| Schema Field     | ADF Element | Format                                                                                      |
| ---------------- | ----------- | ------------------------------------------------------------------------------------------- |
| `system`         | Table cell  | Plain text                                                                                  |
| `endpoint`       | Table cell  | Plain text                                                                                  |
| `type`           | Table cell  | Plain text (badge color: #deebff for External, #fffae6 for Acquisition, #ffebe6 for Legacy) |
| `apiType`        | Table cell  | Inline code                                                                                 |
| `authentication` | Table cell  | Plain text                                                                                  |
| `purpose`        | Table cell  | Plain text                                                                                  |

**Example JSON Input**:

```json
{
  "outgoingEndpoints": [
    {
      "system": "Epic EHR",
      "endpoint": "/api/FHIR/R4/Patient",
      "type": "External",
      "apiType": "REST",
      "authentication": "OAuth2 client credentials",
      "purpose": "Fetch patient data from Epic"
    },
    {
      "system": "Lab Results Feed",
      "endpoint": "lab-results-topic",
      "type": "Acquisition",
      "apiType": "Kafka",
      "authentication": "mTLS certificate",
      "purpose": "Subscribe to new lab result events"
    }
  ]
}
```

**Incoming Endpoints**:

**Array Item**: `{ system: string, endpoint: string, type: "External" | "Acquisition" | "Legacy", apiType: "Webhook" | "Kafka" | "WebSocket", authentication: string, purpose: string }`

**ADF Structure**:

- H4: "Incoming Endpoints"
- Conditional check: if empty, show "No incoming integrations."
- Else: 6-column table (same structure as outgoing)

#### 5.3 GraphQL Requirements

**Source**: `serviceDependencies.graphqlRequirements` object

**Queries**:

**Array Item**: `{ queryName: string, purpose: string, dataResources: string, operationType: "FHIR Read" | "FHIR Search" | "Non-FHIR" }`

**ADF Structure**:

- H4: "Queries"
- Conditional check: if empty, show "No GraphQL queries required."
- Else: 4-column table

**Example Mapping**:

| Schema Field    | ADF Element | Format      |
| --------------- | ----------- | ----------- |
| `queryName`     | Table cell  | Inline code |
| `purpose`       | Table cell  | Plain text  |
| `dataResources` | Table cell  | Plain text  |
| `operationType` | Table cell  | Plain text  |

**Mutations**:

**Array Item**: `{ mutationName: string, purpose: string, operation: string, operationType: "FHIR Create" | "FHIR Update" | "FHIR Delete" | "Non-FHIR" }`

**ADF Structure**:

- H4: "Mutations"
- Conditional check: if empty, show "No GraphQL mutations required."
- Else: 4-column table

**Example Mapping**:

| Schema Field    | ADF Element | Format      |
| --------------- | ----------- | ----------- |
| `mutationName`  | Table cell  | Inline code |
| `purpose`       | Table cell  | Plain text  |
| `operation`     | Table cell  | Plain text  |
| `operationType` | Table cell  | Plain text  |

---

### 6. Healthcare Standards Section

**Source**: `healthcareStandards` object

#### 6.1 FHIR Resource Mapping

**Array Item**: `{ useCase: string, fhirResource: string, profile: string }`

**ADF Structure**:

- H3: "FHIR Resource Mapping"
- Conditional check: if empty, show "No FHIR mappings defined."
- Else: 3-column table

**Rendering Algorithm**:

```typescript
builder.heading(3, 'FHIR Resource Mapping');

if (fhirResourceMapping.length === 0) {
  builder.paragraph('No FHIR resource mappings defined.');
} else {
  builder.table(t => {
    t.row(r => {
      r.header('Use Case', { background: '#deebff' });
      r.header('FHIR Resource', { background: '#deebff' });
      r.header('Profile', { background: '#deebff' });
    });
    fhirResourceMapping.forEach(mapping => {
      t.row(r => {
        r.cell(mapping.useCase);
        r.cell(p => p.code(mapping.fhirResource));
        r.cell(p => p.code(mapping.profile));
      });
    });
  });
}
```

**Example JSON Input**:

```json
{
  "fhirResourceMapping": [
    {
      "useCase": "Store patient demographics",
      "fhirResource": "Patient",
      "profile": "http://hl7.org/fhir/us/core/StructureDefinition/us-core-patient"
    },
    {
      "useCase": "Record vital signs",
      "fhirResource": "Observation",
      "profile": "http://hl7.org/fhir/us/core/StructureDefinition/us-core-vital-signs"
    }
  ]
}
```

**Example Mapping**:

| Schema Field   | ADF Element | Format      |
| -------------- | ----------- | ----------- |
| `useCase`      | Table cell  | Plain text  |
| `fhirResource` | Table cell  | Inline code |
| `profile`      | Table cell  | Inline code |

---

### 7. Workflow Orchestration Section

**Source**: `workflowOrchestration` object
**Subsections**: Workflow Inventory, Detailed Workflows, Decision Tables

#### 7.1 Workflow Inventory

**Array Item** (from `workflowDefinitions`): `{ workflowName: string, workflowType: enum, bpmElements: string, dmnTables: string, externalCalls: string, humanTasks: string, errorPaths: string }`

**Enum Values for `workflowType`**: Saga/Compensation, State Machine, Sequential, Service Task, Event-Driven, Human-Centric

**ADF Structure**:

- H3: "Workflow Inventory"
- Conditional check: if empty, show "No workflows defined."
- Else: 7-column table

**Rendering Algorithm**:

```typescript
builder.heading(3, 'Workflow Inventory');

if (workflowDefinitions.length === 0) {
  builder.paragraph('No workflows defined.');
} else {
  builder.table(t => {
    t.row(r => {
      r.header('Workflow Name', { background: '#deebff' });
      r.header('Type', { background: '#deebff' });
      r.header('BPM Elements', { background: '#deebff' });
      r.header('DMN Tables', { background: '#deebff' });
      r.header('External Calls', { background: '#deebff' });
      r.header('Human Tasks', { background: '#deebff' });
      r.header('Error Paths', { background: '#deebff' });
    });
    workflowDefinitions.forEach(workflow => {
      t.row(r => {
        r.cell(workflow.workflowName);
        r.cell(workflow.workflowType);
        r.cell(workflow.bpmElements);
        r.cell(workflow.dmnTables);
        r.cell(workflow.externalCalls);
        r.cell(workflow.humanTasks);
        r.cell(workflow.errorPaths);
      });
    });
  });
}
```

**Example JSON Input**:

```json
{
  "workflowDefinitions": [
    {
      "workflowName": "Patient Onboarding",
      "workflowType": "Human-Centric",
      "bpmElements": "Start -> Register -> Verify -> Complete",
      "dmnTables": "2 decision tables (eligibility, priority)",
      "externalCalls": "Epic API (patient lookup), Identity Service (MFA)",
      "humanTasks": "Verification approval by admin",
      "errorPaths": "Rollback on failed verification, manual review queue"
    }
  ]
}
```

**Example Mapping**:

| Schema Field    | ADF Element | Format     |
| --------------- | ----------- | ---------- |
| `workflowName`  | Table cell  | Plain text |
| `workflowType`  | Table cell  | Plain text |
| `bpmElements`   | Table cell  | Plain text |
| `dmnTables`     | Table cell  | Plain text |
| `externalCalls` | Table cell  | Plain text |
| `humanTasks`    | Table cell  | Plain text |
| `errorPaths`    | Table cell  | Plain text |

#### 7.2 Detailed Workflows

**Array Item** (from `workflowDetails`): `{ workflowName: string, steps: [ { action: string, actor: string, errorHandling?: string } ] }`

**ADF Structure**:

- H3: "Detailed Workflows"
- For each workflow: H4 subheading with workflow name
- For each workflow: 3-column table (Step #, Action, Actor)
- Optional: Error handling row if errorHandling is not null

**Rendering Algorithm**:

```typescript
builder.heading(3, 'Detailed Workflows');

if (workflowDetails.length === 0) {
  builder.paragraph('No detailed workflow steps defined.');
} else {
  workflowDetails.forEach((workflow, index) => {
    builder.heading(4, `Workflow: ${workflow.workflowName}`);

    if (workflow.steps.length === 0) {
      builder.paragraph('No steps defined for this workflow.');
    } else {
      builder.table(t => {
        t.row(r => {
          r.header('Step #', { background: '#deebff' });
          r.header('Action', { background: '#deebff' });
          r.header('Actor', { background: '#deebff' });
          if (workflow.steps.some(s => s.errorHandling)) {
            r.header('Error Handling', { background: '#ffebe6' });
          }
        });
        workflow.steps.forEach((step, stepIndex) => {
          t.row(r => {
            r.cell(String(stepIndex + 1));
            r.cell(step.action);
            r.cell(step.actor);
            if (workflow.steps.some(s => s.errorHandling)) {
              r.cell(step.errorHandling || 'None');
            }
          });
        });
      });
    }
  });
}
```

**Example JSON Input**:

```json
{
  "workflowDetails": [
    {
      "workflowName": "Patient Onboarding",
      "steps": [
        {
          "action": "Submit registration form",
          "actor": "Patient",
          "errorHandling": null
        },
        {
          "action": "Validate email address",
          "actor": "System",
          "errorHandling": "Send verification email (retry 3x)"
        },
        {
          "action": "Approve registration",
          "actor": "Admin",
          "errorHandling": "Escalate to supervisor if no action in 24h"
        }
      ]
    }
  ]
}
```

**Example Mapping**:

| Schema Field    | ADF Element | Format                                           |
| --------------- | ----------- | ------------------------------------------------ |
| `workflowName`  | H4 heading  | Plain text                                       |
| `action`        | Table cell  | Plain text                                       |
| `actor`         | Table cell  | Plain text                                       |
| `errorHandling` | Table cell  | Plain text (optional, red background if present) |

#### 7.3 Decision Tables

**Array Item** (from `decisionTables`): `{ tableName: string, inputs: string[], outputs: string[], rules: [ { inputs: (string|number|boolean)[], outputs: (string|number|boolean|null)[], action: string } ] }`

**ADF Structure**:

- H3: "Decision Tables"
- For each decision table: H4 subheading with table name
- For each decision table: Dynamic column table
  - Headers: [inputs...] | [outputs...] | Action
  - Rows: One per rule

**Rendering Algorithm**:

```typescript
builder.heading(3, 'Decision Tables');

if (decisionTables.length === 0) {
  builder.paragraph('No decision tables defined.');
} else {
  decisionTables.forEach(table => {
    builder.heading(4, `Decision: ${table.tableName}`);

    if (table.rules.length === 0) {
      builder.paragraph('No rules defined for this decision table.');
    } else {
      builder.table(t => {
        // Dynamic headers: inputs | outputs | action
        t.row(r => {
          // Input columns
          table.inputs.forEach(inputCol => {
            r.header(inputCol, { background: '#deebff' });
          });
          // Output columns
          table.outputs.forEach(outputCol => {
            r.header(outputCol, { background: '#e3fcef' });
          });
          // Action column
          r.header('Action', { background: '#fffae6' });
        });

        // Data rows
        table.rules.forEach(rule => {
          t.row(r => {
            // Input values
            rule.inputs.forEach(inputVal => {
              r.cell(String(inputVal));
            });
            // Output values
            rule.outputs.forEach(outputVal => {
              r.cell(outputVal === null ? 'N/A' : String(outputVal));
            });
            // Action
            r.cell(rule.action);
          });
        });
      });
    }
  });
}
```

**Example JSON Input**:

```json
{
  "decisionTables": [
    {
      "tableName": "Patient Eligibility",
      "inputs": ["Age", "Insurance Type", "Pre-existing Condition"],
      "outputs": ["Eligible", "Tier"],
      "rules": [
        {
          "inputs": [">18", "Medicare", false],
          "outputs": [true, "Gold"],
          "action": "Approve immediately"
        },
        {
          "inputs": [">18", "Commercial", true],
          "outputs": [true, "Silver"],
          "action": "Require additional documentation"
        },
        {
          "inputs": ["<18", null, null],
          "outputs": [false, null],
          "action": "Refer to pediatric program"
        }
      ]
    }
  ]
}
```

**Example Mapping**:

| Schema Element    | ADF Element   | Format                                    |
| ----------------- | ------------- | ----------------------------------------- |
| `tableName`       | H4 heading    | Plain text                                |
| `inputs`          | Table headers | Dynamic column headers (blue background)  |
| `outputs`         | Table headers | Dynamic column headers (green background) |
| `rules[].inputs`  | Table cells   | Coerced to string                         |
| `rules[].outputs` | Table cells   | Coerced to string or "N/A" if null        |
| `rules[].action`  | Table cells   | Plain text (yellow background)            |

---

### 8. Events & Notifications Section

**Source**: `eventsNotifications` object

#### 8.1 Entity Lifecycle Events

**Array Item**: `{ eventName: string, primaryResource: string, triggerCondition: string, eventPayload: string, interaction: "Create" | "Update" | "Delete" | "N/A", fhirPathExpression?: string }`

**ADF Structure**:

- H3: "Entity Lifecycle Events"
- Conditional check: if empty, show "No lifecycle events defined."
- Else: 6-column table (Event Name, Primary Resource, Trigger Condition, Event Payload, Interaction, FHIRPath)

**Rendering Algorithm**:

```typescript
builder.heading(3, 'Entity Lifecycle Events');

if (events.length === 0) {
  builder.paragraph('No lifecycle events defined.');
} else {
  builder.table(t => {
    t.row(r => {
      r.header('Event Name', { background: '#deebff' });
      r.header('Primary Resource', { background: '#deebff' });
      r.header('Trigger Condition', { background: '#deebff' });
      r.header('Event Payload', { background: '#deebff' });
      r.header('Interaction', { background: '#deebff' });
      r.header('FHIRPath Expression', { background: '#deebff' });
    });
    events.forEach(event => {
      t.row(r => {
        r.cell(p => p.code(event.eventName));
        r.cell(p => p.code(event.primaryResource));
        r.cell(event.triggerCondition);
        r.cell(event.eventPayload);
        r.cell(event.interaction);
        r.cell(
          event.fhirPathExpression
            ? p => p.code(event.fhirPathExpression)
            : 'N/A'
        );
      });
    });
  });
}
```

**Example JSON Input**:

```json
{
  "entityLifecycleEvents": [
    {
      "eventName": "patient.created",
      "primaryResource": "Patient",
      "triggerCondition": "New patient record inserted",
      "eventPayload": "Patient resource (minimal profile)",
      "interaction": "Create",
      "fhirPathExpression": "Patient.meta.lastUpdated > now() - 1 minute"
    },
    {
      "eventName": "observation.updated",
      "primaryResource": "Observation",
      "triggerCondition": "Lab result status changes from 'preliminary' to 'final'",
      "eventPayload": "Full Observation resource",
      "interaction": "Update",
      "fhirPathExpression": "Observation.status = 'final' and Observation.status != @original.status"
    }
  ]
}
```

**Example Mapping**:

| Schema Field         | ADF Element | Format                         |
| -------------------- | ----------- | ------------------------------ |
| `eventName`          | Table cell  | Inline code                    |
| `primaryResource`    | Table cell  | Inline code                    |
| `triggerCondition`   | Table cell  | Plain text                     |
| `eventPayload`       | Table cell  | Plain text                     |
| `interaction`        | Table cell  | Plain text                     |
| `fhirPathExpression` | Table cell  | Inline code (or "N/A" if null) |

---

### 9. UI Technical Requirements Section

**Source**: `uiTechnicalRequirements` object
**Subsections**: Screen Specifications, Component Specifications, Notification Specifications, Generated Document Specifications

#### 9.1 Screen Specifications

**Array Item**: `{ name: string, purpose: string, screenComponents: string, performanceTarget: string }`

**ADF Structure**:

- H3: "Screen Specifications"
- Conditional check: if empty, show "No screens specified."
- Else: 4-column table

**Example Mapping**:

| Schema Field        | ADF Element | Format     |
| ------------------- | ----------- | ---------- |
| `name`              | Table cell  | Plain text |
| `purpose`           | Table cell  | Plain text |
| `screenComponents`  | Table cell  | Plain text |
| `performanceTarget` | Table cell  | Plain text |

#### 9.2 Component Specifications

**Array Item**: `{ name: string, purpose: string, screen: string, dataElements: string, userActions: string, note?: string }`

**ADF Structure**:

- H3: "Component Specifications"
- Conditional check: if empty, show "No components specified."
- Else: 6-column table (Component Name, Purpose, Screen, Data Elements, User Actions, Notes)

**Example Mapping**:

| Schema Field   | ADF Element | Format                              |
| -------------- | ----------- | ----------------------------------- |
| `name`         | Table cell  | Plain text                          |
| `purpose`      | Table cell  | Plain text                          |
| `screen`       | Table cell  | Plain text                          |
| `dataElements` | Table cell  | Plain text                          |
| `userActions`  | Table cell  | Plain text                          |
| `note`         | Table cell  | Plain text (optional, omit if null) |

#### 9.3 Notification Specifications

**Array Item**: `{ name: string, purpose: string, channel: "SMS" | "Email" | "Fax" | "In-App" | "External Vendor", dataElements: string }`

**ADF Structure**:

- H3: "Notification Specifications"
- Conditional check: if empty, show "No notifications specified."
- Else: 4-column table

**Example Mapping**:

| Schema Field   | ADF Element | Format                                                             |
| -------------- | ----------- | ------------------------------------------------------------------ |
| `name`         | Table cell  | Plain text                                                         |
| `purpose`      | Table cell  | Plain text                                                         |
| `channel`      | Table cell  | Plain text (badge color: #deebff for In-App, #fffae6 for external) |
| `dataElements` | Table cell  | Plain text                                                         |

#### 9.4 Generated Document Specifications

**Array Item**: `{ name: string, purpose: string, type: "CSV" | "Word" | "PDF" | "Image" | "Other", dataElements: string }`

**ADF Structure**:

- H3: "Generated Documents"
- Conditional check: if empty, show "No generated documents specified."
- Else: 4-column table

**Example Mapping**:

| Schema Field   | ADF Element | Format                                          |
| -------------- | ----------- | ----------------------------------------------- |
| `name`         | Table cell  | Plain text                                      |
| `purpose`      | Table cell  | Plain text                                      |
| `type`         | Table cell  | Plain text (enum: CSV, Word, PDF, Image, Other) |
| `dataElements` | Table cell  | Plain text                                      |

---

### 10. Performance & Scalability Section

**Source**: `performanceScale` object
**Subsections**: Performance Targets, Load Projections, Data Retention, Growth Projections

#### 10.1 Performance Targets

**Array Item**: `{ userAction: string, p50Target: string, p99Target: string, notes?: string }`

**ADF Structure**:

- H3: "Performance Targets"
- Conditional check: if empty, show "No performance targets defined."
- Else: 4-column table (User Action, P50 Target, P99 Target, Notes)

**Example Mapping**:

| Schema Field | ADF Element | Format                |
| ------------ | ----------- | --------------------- |
| `userAction` | Table cell  | Plain text            |
| `p50Target`  | Table cell  | Plain text            |
| `p99Target`  | Table cell  | Plain text            |
| `notes`      | Table cell  | Plain text (optional) |

#### 10.2 Load Projections

**Array Item**: `{ metric: string, projectedVolume: string, peak?: string, notes?: string }`

**ADF Structure**:

- H3: "Load Projections"
- Conditional check: if empty, show "No load projections defined."
- Else: 4-column table (Metric, Projected Volume, Peak, Notes)

#### 10.3 Data Retention

**Array Item**: `{ dataType: string, retentionPeriod: string, archivalStrategy: string, notes?: string }`

**ADF Structure**:

- H3: "Data Retention"
- Conditional check: if empty, show "No retention policies defined."
- Else: 4-column table (Data Type, Retention Period, Archival Strategy, Notes)

#### 10.4 Growth Projections

**Array Item**: `{ data: string, storageGrowthRate: string, hotStorageRequirement: string, annualColdStorageRequirement: string, notes?: string }`

**ADF Structure**:

- H3: "Growth Projections"
- Conditional check: if empty, show "No growth projections defined."
- Else: 5-column table (Data, Storage Growth Rate, Hot Storage, Annual Cold Storage, Notes)

---

### 11. Testing & Quality Section

**Source**: `testingQuality` object
**Subsections**: Test Scenarios, Production Smoke Tests, Monitoring & Alerting

#### 11.1 Test Scenarios

**Array Item**: `{ feature: string, scenarios: [ { name: string, type: "Happy Path" | "Failure", given: string[], when: string[], then: string[] } ] }`

**ADF Structure**:

- H3: "Test Scenarios"
- For each feature: H4 subheading with feature name
- For each scenario: H5 subheading with scenario name (with type badge)
- For each scenario: Bullet lists for Given/When/Then

**Rendering Algorithm**:

```typescript
builder.heading(3, 'Test Scenarios');

if (testScenarios.length === 0) {
  builder.paragraph('No test scenarios defined.');
} else {
  testScenarios.forEach(feature => {
    builder.heading(4, `Feature: ${feature.feature}`);

    feature.scenarios.forEach(scenario => {
      builder.heading(5, scenario.name);

      builder.paragraph('Type: ');
      // Add type badge
      p.status(scenario.type, scenario.type === 'Happy Path' ? 'green' : 'red');

      // Given
      builder.heading(6, 'Given');
      builder.bulletList(list => {
        scenario.given.forEach(item => list.item(item));
      });

      // When
      builder.heading(6, 'When');
      builder.bulletList(list => {
        scenario.when.forEach(item => list.item(item));
      });

      // Then
      builder.heading(6, 'Then');
      builder.bulletList(list => {
        scenario.then.forEach(item => list.item(item));
      });

      builder.rule();
    });
  });
}
```

**Example JSON Input**:

```json
{
  "testScenarios": [
    {
      "feature": "Patient Registration",
      "scenarios": [
        {
          "name": "Register new patient with valid data",
          "type": "Happy Path",
          "given": ["Patient details form is displayed", "User has admin role"],
          "when": [
            "User enters valid patient name, DOB, contact info",
            "User clicks Register button"
          ],
          "then": [
            "Patient record is created",
            "Success confirmation message is shown",
            "Patient ID is generated"
          ]
        }
      ]
    }
  ]
}
```

#### 11.2 Production Smoke Tests

**Array Item**: `{ workflow: string, reason: string, keyChecks: string }`

**ADF Structure**:

- H3: "Production Smoke Tests"
- Conditional check: if empty, show "No smoke tests defined."
- Else: 3-column table (Workflow, Reason, Key Checks)

#### 11.3 Monitoring & Alerting

**Array Item**: `{ metric: string, alertThreshold: string, action: string }`

**ADF Structure**:

- H3: "Monitoring & Alerting"
- Conditional check: if empty, show "No monitoring rules defined."
- Else: 3-column table (Metric, Alert Threshold, Action)

---

### 12. Risks & Mitigations Section

**Source**: `risksMitigations` object

#### 12.1 Technical Risks

**Array Item**: `{ risk: string, identifiedBy: "Product" | "Technology" | "Other", impact: "Low" | "Medium" | "High" | "Critical", probability: "Low" | "Medium" | "High", mitigationStrategy: string }`

**ADF Structure**:

- H3: "Technical Risks"
- Conditional check: if empty, show "No technical risks identified."
- Else: 5-column table with row coloring based on impact
  - Low: white
  - Medium: #fffae6 (yellow)
  - High: #ffebe6 (light red)
  - Critical: #ffebe6 (light red, bold)

**Rendering Algorithm**:

```typescript
builder.heading(3, 'Technical Risks');

if (risks.length === 0) {
  builder.paragraph('No technical risks identified.');
} else {
  builder.table(t => {
    t.row(r => {
      r.header('Risk Description', { background: '#deebff' });
      r.header('Identified By', { background: '#deebff' });
      r.header('Impact', { background: '#deebff' });
      r.header('Probability', { background: '#deebff' });
      r.header('Mitigation Strategy', { background: '#deebff' });
    });
    risks.forEach(risk => {
      const impactColor =
        risk.impact === 'Critical' || risk.impact === 'High'
          ? '#ffebe6'
          : risk.impact === 'Medium'
          ? '#fffae6'
          : undefined;
      t.row(r => {
        r.cell(risk.risk);
        r.cell(risk.identifiedBy);
        r.cell(risk.impact);
        r.cell(risk.probability);
        r.cell(risk.mitigationStrategy);
      });
    });
  });
}
```

**Example JSON Input**:

```json
{
  "technicalRisks": [
    {
      "risk": "FHIR server availability during peak load",
      "identifiedBy": "Technology",
      "impact": "High",
      "probability": "Medium",
      "mitigationStrategy": "Implement circuit breaker, retry logic with exponential backoff, cache frequently accessed resources"
    },
    {
      "risk": "Data synchronization lag between systems",
      "identifiedBy": "Product",
      "impact": "Medium",
      "probability": "High",
      "mitigationStrategy": "Use event-driven architecture with eventual consistency, provide UI indicators for stale data"
    }
  ]
}
```

**Example Mapping**:

| Schema Field         | ADF Element | Format                                                           |
| -------------------- | ----------- | ---------------------------------------------------------------- |
| `risk`               | Table cell  | Plain text                                                       |
| `identifiedBy`       | Table cell  | Plain text                                                       |
| `impact`             | Table cell  | Plain text (row color: red for High/Critical, yellow for Medium) |
| `probability`        | Table cell  | Plain text                                                       |
| `mitigationStrategy` | Table cell  | Plain text                                                       |

---

### 13. Open Questions Section

**Source**: `openQuestions` object

#### 13.1 Architecture Questions

**Array Item**: `{ question: string, impactOnArchitecture: string, sizingImpact: "Small" | "Medium" | "Large", needByWhen: string, answer?: string, answeredBy?: string, answeredOn?: string }`

**ADF Structure**:

- H3: "Architecture Questions"
- Conditional check: if empty, show "No open questions."
- Else: Dynamic rendering - answered vs unanswered questions
  - Unanswered: 4-column table (Question, Impact, Sizing Impact, Need By)
  - Answered: 7-column table (Question, Answer, Answered By, Answered On, Impact, Sizing Impact, Need By)

**Rendering Algorithm**:

```typescript
builder.heading(3, 'Architecture Questions');

const unanswered = questions.filter(q => !q.answer);
const answered = questions.filter(q => q.answer);

if (questions.length === 0) {
  builder.paragraph('No open questions.');
} else {
  // Answered questions table
  if (answered.length > 0) {
    builder.heading(4, 'Answered Questions');
    builder.table(t => {
      t.row(r => {
        r.header('Question', { background: '#e3fcef' });
        r.header('Answer', { background: '#e3fcef' });
        r.header('Answered By', { background: '#e3fcef' });
        r.header('Answered On', { background: '#e3fcef' });
      });
      answered.forEach(q => {
        t.row(r => {
          r.cell(q.question);
          r.cell(q.answer);
          r.cell(q.answeredBy);
          r.cell(q.answeredOn);
        });
      });
    });
  }

  // Unanswered questions table
  if (unanswered.length > 0) {
    builder.heading(4, 'Unanswered Questions');
    builder.table(t => {
      t.row(r => {
        r.header('Question', { background: '#fffae6' });
        r.header('Architecture Impact', { background: '#fffae6' });
        r.header('Sizing Impact', { background: '#fffae6' });
        r.header('Need By When', { background: '#fffae6' });
      });
      unanswered.forEach(q => {
        t.row(r => {
          r.cell(q.question);
          r.cell(q.impactOnArchitecture);
          r.cell(q.sizingImpact);
          r.cell(q.needByWhen);
        });
      });
    });
  }
}
```

**Example JSON Input**:

```json
{
  "architectureQuestions": [
    {
      "question": "Should we implement FHIR subscriptions or polling?",
      "impactOnArchitecture": "Determines event processing model and infrastructure",
      "sizingImpact": "Large",
      "needByWhen": "Design phase completion (end of Q1)",
      "answer": "Implement subscriptions with polling fallback for resilience",
      "answeredBy": "Architecture Review Board",
      "answeredOn": "2025-01-10"
    },
    {
      "question": "Will multi-tenancy be required in initial release?",
      "impactOnArchitecture": "Affects data isolation, security model, and database schema",
      "sizingImpact": "Large",
      "needByWhen": "Before development sprint planning",
      "answer": null,
      "answeredBy": null,
      "answeredOn": null
    }
  ]
}
```

**Example Mapping**:

| Schema Field           | ADF Element | Format                                  |
| ---------------------- | ----------- | --------------------------------------- |
| `question`             | Table cell  | Plain text                              |
| `impactOnArchitecture` | Table cell  | Plain text                              |
| `sizingImpact`         | Table cell  | Plain text (enum: Small, Medium, Large) |
| `needByWhen`           | Table cell  | Plain text                              |
| `answer`               | Table cell  | Plain text (only in answered table)     |
| `answeredBy`           | Table cell  | Plain text (only in answered table)     |
| `answeredOn`           | Table cell  | ISO 8601 date (only in answered table)  |

---

## Complex Table Structures

### Decision Table Dynamic Columns

**Pattern**: Generate table headers and cells dynamically from `inputs` and `outputs` arrays

**Algorithm**:

1. Extract `tableName` from decision table object → Use as H4 heading
2. Parse `inputs` array → Generate input header cells with blue background (#deebff)
3. Parse `outputs` array → Generate output header cells with green background (#e3fcef)
4. Add "Action" column header with yellow background (#fffae6)
5. Iterate over `rules` array:
   - Create row with input values (coerced to string)
   - Create row with output values (coerced to string, "N/A" if null)
   - Create row with action text

**Example Transformation**:

Input JSON:

```json
{
  "tableName": "Coverage Eligibility",
  "inputs": ["Age", "Plan Type", "Employed"],
  "outputs": ["Eligible", "Copay Tier"],
  "rules": [
    {
      "inputs": ["65+", "Medicare", true],
      "outputs": [true, "Tier1"],
      "action": "Auto-approve"
    },
    {
      "inputs": ["<65", "Commercial", false],
      "outputs": [true, "Tier2"],
      "action": "Manual review"
    }
  ]
}
```

Resulting ADF Table:

```
| Age   | Plan Type  | Employed | Eligible | Copay Tier | Action        |
|-------|------------|----------|----------|------------|---------------|
| 65+   | Medicare   | true     | true     | Tier1      | Auto-approve  |
| <65   | Commercial | false    | true     | Tier2      | Manual review |
```

ADF Generation:

```typescript
builder.heading(4, 'Decision: Coverage Eligibility');

builder.table(t => {
  // Headers from inputs array
  t.row(r => {
    ['Age', 'Plan Type', 'Employed'].forEach(input => {
      r.header(input, { background: '#deebff' });
    });
    // Headers from outputs array
    ['Eligible', 'Copay Tier'].forEach(output => {
      r.header(output, { background: '#e3fcef' });
    });
    // Action column
    r.header('Action', { background: '#fffae6' });
  });

  // Data rows
  rules.forEach(rule => {
    t.row(r => {
      rule.inputs.forEach(val => r.cell(String(val)));
      rule.outputs.forEach(val => r.cell(val === null ? 'N/A' : String(val)));
      r.cell(rule.action);
    });
  });
});
```

---

## Conditional Rendering Rules

| Field                                                        | Condition   | Action if Empty                            |
| ------------------------------------------------------------ | ----------- | ------------------------------------------ |
| `metadata.approved`                                          | null        | Omit from info panel                       |
| `metadata.businessRulesDocument`                             | null        | Omit link from info panel                  |
| `metadata.productRequirements`                               | null        | Omit link from info panel                  |
| `assumptions`                                                | empty array | Show "No assumptions documented."          |
| `securityAuthentication.oauth2Scopes`                        | empty array | Show "No OAuth2 scopes defined."           |
| `securityAuthentication.roleBasedAccessControls`             | empty array | Show "No RBAC rules defined."              |
| `serviceDependencies.internalServices`                       | empty array | Show "No internal service dependencies."   |
| `serviceDependencies.externalIntegrations.outgoingEndpoints` | empty array | Show "No outgoing integrations."           |
| `serviceDependencies.externalIntegrations.incomingEndpoints` | empty array | Show "No incoming integrations."           |
| `serviceDependencies.graphqlRequirements.requiredQueries`    | empty array | Show "No GraphQL queries required."        |
| `serviceDependencies.graphqlRequirements.requiredMutations`  | empty array | Show "No GraphQL mutations required."      |
| `healthcareStandards.fhirResourceMapping`                    | empty array | Show "No FHIR resource mappings defined."  |
| `workflowOrchestration.workflowDefinitions`                  | empty array | Show "No workflows defined."               |
| `workflowOrchestration.workflowDetails`                      | empty array | Show "No detailed workflow steps defined." |
| `workflowOrchestration.decisionTables`                       | empty array | Show "No decision tables defined."         |
| `eventsNotifications.entityLifecycleEvents`                  | empty array | Show "No lifecycle events defined."        |
| `uiTechnicalRequirements.screenSpecs`                        | empty array | Show "No screens specified."               |
| `uiTechnicalRequirements.componentSpecs`                     | empty array | Show "No components specified."            |
| `uiTechnicalRequirements.notificationSpecs`                  | empty array | Show "No notifications specified."         |
| `uiTechnicalRequirements.generatedDocumentSpecs`             | empty array | Show "No generated documents specified."   |
| `performanceScale.performanceTargets`                        | empty array | Show "No performance targets defined."     |
| `performanceScale.loadProjections`                           | empty array | Show "No load projections defined."        |
| `performanceScale.dataRetention`                             | empty array | Show "No retention policies defined."      |
| `performanceScale.growthProjections`                         | empty array | Show "No growth projections defined."      |
| `testingQuality.testScenarios`                               | empty array | Show "No test scenarios defined."          |
| `testingQuality.productionSmokeTests`                        | empty array | Show "No smoke tests defined."             |
| `testingQuality.monitoringAlerting`                          | empty array | Show "No monitoring rules defined."        |
| `risksMitigations.technicalRisks`                            | empty array | Show "No technical risks identified."      |
| `openQuestions.architectureQuestions`                        | empty array | Show "No open questions."                  |

---

## Field Formatting Guidelines

| Field Type                  | Context                   | Format                                | ADF Method                                            |
| --------------------------- | ------------------------- | ------------------------------------- | ----------------------------------------------------- |
| OAuth2 scope                | Security table            | Inline code                           | `.code('patient/Patient.read')`                       |
| FHIR resource name          | Healthcare tables         | Inline code                           | `.code('Observation')`                                |
| FHIR profile URL            | Healthcare tables         | Inline code                           | `.code('http://hl7.org/fhir/us/core/...')`            |
| API endpoint                | Service dependency tables | Inline code                           | `.code('GET /fhir/Patient/{id}')`                     |
| GraphQL query/mutation      | Service dependency tables | Inline code                           | `.code('getPatient')`                                 |
| Decision table input/output | Workflow tables           | String (no formatting)                | `.cell(String(value))`                                |
| User role                   | Security/workflow tables  | Plain text                            | `.cell(role)`                                         |
| Status value                | Metadata/workflow tables  | Status badge                          | `.status('Review', 'yellow')`                         |
| Date string                 | Metadata/questions tables | ISO 8601                              | `.cell('2025-01-15')`                                 |
| Feature name                | Heading text              | Plain text with title case            | `.heading(1, 'Technical Requirements: Feature Name')` |
| Section heading             | Major sections            | H2 plain text                         | `.heading(2, 'Section Name')`                         |
| Subsection heading          | Tables/detailed content   | H3-H6 plain text                      | `.heading(3, 'Subsection Name')`                      |
| Metric description          | Performance/monitoring    | Plain text or code if identifier      | `.cell('Database Query Time')`                        |
| Error handling description  | Workflow steps            | Plain text or code for system actions | `.cell('Retry 3x with exponential backoff')`          |

---

## Validation Rules

### Table Structure Validation

1. **All tables MUST have proper headers**: Every ADF table must include a header row with appropriate background color (#deebff is default)
2. **Dynamic tables MUST validate column consistency**: When generating tables from arrays, verify that all rows have the same number of cells as headers
3. **No empty tables**: If source data is empty, show placeholder text instead of rendering empty table
4. **Column count must match data count**: For decision tables, ensure `inputs.length + outputs.length + 1` = column count

### Data Type Validation

1. **All dates MUST use ISO 8601 format** (YYYY-MM-DD)
2. **Status values MUST match enum constraints** (Draft, Review, Approved, Final)
3. **Impact levels MUST be one of**: Low, Medium, High, Critical
4. **Probability levels MUST be one of**: Low, Medium, High
5. **Access levels MUST be one of**: Read, Write, Full
6. **Workflow types MUST be one of**: Saga/Compensation, State Machine, Sequential, Service Task, Event-Driven, Human-Centric
7. **Notification channels MUST be one of**: SMS, Email, Fax, In-App, External Vendor
8. **Document types MUST be one of**: CSV, Word, PDF, Image, Other

### ADF Structure Validation

1. **H1 heading must be present**: Document must start with a single H1 containing feature name
2. **Heading hierarchy must be sequential**: No H1 → H4 jumps; H2 must precede H3, etc.
3. **Panel elements must have valid type**: info, success, warning, error (not custom values)
4. **Status badges must have valid color**: green, yellow, red, blue (for status names: Approved, Draft/Review, Critical Risk, Final)
5. **Color codes must be valid hex values**: #deebff, #e3fcef, #ffebe6, #fffae6 (or custom valid hex)

---

## Example: Complete Section Rendering

Given this input:

```json
{
  "metadata": {
    "feature": "Lab Results Integration",
    "purpose": "Enable real-time lab result delivery to EHR",
    "targetRelease": "Q2 2025",
    "status": "Approved",
    "created": "2025-01-15",
    "approved": "2025-01-20",
    "technicalLead": "Alice Chen",
    "productManager": "Bob Williams"
  },
  "assumptions": [
    "Lab systems support SFTP for file delivery",
    "Network connectivity is stable"
  ],
  "securityAuthentication": {
    "oauth2Scopes": [
      {
        "scope": "patient/DiagnosticReport.read",
        "purpose": "Read lab results",
        "userRoles": ["Provider"]
      }
    ],
    "roleBasedAccessControls": [
      {
        "userRole": "Provider",
        "controlName": "Read Lab Results",
        "dataResource": "DiagnosticReport",
        "accessLevel": "Read",
        "contextRestrictions": "Only own patients",
        "requiredScope": "patient/DiagnosticReport.read"
      }
    ]
  }
}
```

Generated ADF:

```typescript
const builder = new ADFBuilder();

// 1. Title
builder.heading(1, 'Technical Requirements: Lab Results Integration');

// 2. Metadata panel
builder.panel('info', p => {
  p.paragraph(para => {
    para
      .text('Purpose: ')
      .bold('Enable real-time lab result delivery to EHR')
      .hardBreak()
      .text('Target Release: ')
      .bold('Q2 2025')
      .hardBreak()
      .text('Status: ');
    para.status('Approved', 'green');
    para
      .hardBreak()
      .text('Created: ')
      .bold('2025-01-15')
      .hardBreak()
      .text('Approved: ')
      .bold('2025-01-20')
      .hardBreak()
      .text('Technical Lead: ')
      .bold('Alice Chen')
      .hardBreak()
      .text('Product Manager: ')
      .bold('Bob Williams');
  });
});
builder.rule();

// 3. Assumptions
builder.heading(2, 'Assumptions');
builder.bulletList(list => {
  list.item('Lab systems support SFTP for file delivery');
  list.item('Network connectivity is stable');
});
builder.rule();

// 4. Security & Authentication
builder.heading(2, 'Security & Authentication');

// OAuth2 Scopes
builder.heading(3, 'OAuth2 Scopes');
builder.table(t => {
  t.row(r => {
    r.header('Scope', { background: '#deebff' });
    r.header('Purpose', { background: '#deebff' });
    r.header('User Roles', { background: '#deebff' });
  });
  t.row(r => {
    r.cell(p => p.code('patient/DiagnosticReport.read'));
    r.cell('Read lab results');
    r.cell('Provider');
  });
});

// RBAC
builder.heading(3, 'Role-Based Access Controls');
builder.table(t => {
  t.row(r => {
    r.header('User Role', { background: '#deebff' });
    r.header('Control Name', { background: '#deebff' });
    r.header('Data Resource', { background: '#deebff' });
    r.header('Access Level', { background: '#deebff' });
    r.header('Context Restrictions', { background: '#deebff' });
    r.header('Required Scope', { background: '#deebff' });
  });
  t.row(r => {
    r.cell('Provider');
    r.cell('Read Lab Results');
    r.cell(p => p.code('DiagnosticReport'));
    r.cell('Read');
    r.cell('Only own patients');
    r.cell(p => p.code('patient/DiagnosticReport.read'));
  });
});
builder.rule();

const doc = builder.build();
```

---

## Performance Considerations

### Memory Efficiency

- Use streaming pattern: Build tables row-by-row within callback, not pre-built arrays
- Validate document once after assembly, not after each section
- Chunk large tables (50+ rows) into logical subsections with H3 headings

### Table Size Limits

- Single table should not exceed 100 rows (Confluence rendering limit ~1000 cells per table)
- Use chunking strategy for data with 30+ items (separate table per logical group)
- Decision tables with 20+ rules should be split by business domain or workflow

### String Handling

- No explicit length restrictions observed in codebase
- Cell content (plain text, code, hyperlinks) concatenated efficiently
- Multi-line cells (using `hardBreak()`) supported

### Optimization Pattern

```typescript
// GOOD: Streaming table rows
builder.table(t => {
  for (const item of items) {
    t.row(r => {
      /* build row */
    });
  }
});

// BAD: Pre-built array of rows
const rows = items.map(item => buildRow(item));
builder.table(t => {
  rows.forEach(row => t.addRow(row));
});
```

---

## Summary

This data model provides a comprehensive mapping between the technical requirements schema and ADF format for Confluence publishing. Key principles:

1. **Hierarchical Structure**: H1 (feature) → H2 (major sections) → H3 (subsections) → H4+ (details)
2. **Conditional Rendering**: Empty arrays show placeholder text, not empty tables
3. **Dynamic Tables**: Decision/evaluation tables generate headers from data
4. **Consistent Styling**: Blue headers (#deebff), green for success (#e3fcef), yellow for caution (#fffae6), red for risks (#ffebe6)
5. **Code Formatting**: Technical identifiers (scopes, resources, endpoints) use inline code
6. **Chunking Strategy**: Tables with 30+ rows use logical subsections with H3 headings
7. **Validation**: All dates ISO 8601, all enums validated, ADF structure validated before publishing
