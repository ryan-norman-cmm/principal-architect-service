Manual Medication and Regimen Entry
Summary
**User Roles**: 1 total

**UI Screens/Components**: 1 total

**Key Workflows**: 4 total

**Internal Services**: 2 total

**External Integrations**: 0 total

Missing Requirements
No missing requirements identified.

Problem & Solution
Problem Statement
Currently, the CoverMyMeds platform has complete dependency on EHR data extraction for medication information, creating workflow blockages when EHR data is unavailable. Users cannot conduct any platform services including prior authorizations, benefit verifications, and manufacturer enrolled services when EHR synchronization is unavailable.

**Who has this problem and how painful is it?**

**Primary sufferer**: Office Staff at provider organizations - Complete workflow blockage when EHR data is unavailable, preventing them from servicing patients and initiating any downstream CoverMyMeds services

**Secondary impact**: Patients, Biopharma partners - Patients face delays in therapy initiation and potential abandonment; Biopharma partners experience reduced platform utilization and delayed time-to-therapy

Solution Overview
Enable Office Staff to manually enter and manage medications and regimens directly within the CoverMyMeds platform, eliminating dependency on EHR data availability. Users will be able to create individual medications or complete treatment regimens through a guided workflow that includes drug search with type-ahead autocomplete, validation against a drug database, and the ability to edit or remove manually entered data.

**User-Facing Capabilities:**

Create individual medications with drug search and validation

Create treatment regimens with multiple medications

Edit and manage manually entered medications and regimens

Link/unlink medications to regimens

Visual indicators distinguishing manual vs EHR-sourced data

Remove medications and regimens with validation checks

**Core Services:**

Medication Order Service for CRUD operations and data provenance tracking

FHIR Terminology Server for drug search, autocomplete, and validation

Integration with existing audit and access control infrastructure

**Expected Benefits:**

Platform Resilience: Eliminate complete dependency on EHR synchronization

Workflow Continuity: Enable users to continue servicing patients during EHR outages

Service Availability: Maintain ability to conduct prior authorizations, benefit verifications, and manufacturer services regardless of EHR status

Assumptions
No assumptions documented.

Success Metrics
Success Indicator

Leading Indicators

Lagging Indicators

Platform continuity during EHR unavailability

Manual medication entry feature adoption rate; Number of manual entries per user session; Time spent in manual entry workflow

Reduction in workflow abandonment due to missing medication data; Platform uptime during EHR data unavailability

User workflow efficiency

User satisfaction scores for manual entry workflows; Error rates during manual entry; Completion rates for manual entry workflows

Increased platform usage during EHR synchronization issues; User retention rates; Support ticket reduction related to missing medication data

Users & Stakeholders
User Roles & Goals
User Type

What They Need To Do

Anticipated User Volume

Usage Frequency

Network Category

Office Staff

Manually create and edit medications and regimens

Not specified

Not specified

Provider

User Role Details
Office Staff
Access & Permissions
User Access Matrix
No access permissions defined.

User Interface Requirements
Screen Inventory
Screen Name

Type

Purpose

Users

Combo Page

Screen

Display patient medications and treatment plans with Add Medication button

Not specified

Screen Details
Screen: Combo Page
**Data Displayed:**

No data elements specified.

**User Actions:**

No user actions specified.

Workflows & Processes
Workflow Definitions
Workflow Name

Frequency

Volume

Starting Point

Success Endpoint

Manual Individual Medication Creation

Not specified

Not specified

Office Staff clicks Add Medication button on Combo Page

Medication saved and displayed on Combo Page with visual indicator

Manual Regimen Creation

Not specified

Not specified

Office Staff selects Treatment plan option

Regimen saved and displayed on Combo Page

Edit Manually Entered Individual Medication

Not specified

Not specified

Office Staff selects manually entered medication

Medication changes saved

Edit Manually Entered Regimen

Not specified

Not specified

Office Staff selects manually entered regimen

Regimen changes saved

Workflow Steps Detail
Workflow #1: Manual Individual Medication Creation
Step

Action

Who Does This

1

Navigate to Combo Page for patient

Office Staff

2

Click Add Medication button

Office Staff

3

Select Medication option from selection form

Office Staff

4

Click Continue

Office Staff

5

Enter drug name in search field and view type-ahead suggestions

Office Staff

6

Select matching drug from suggestions

Office Staff

7

Optionally search for and select existing manually-added treatment plan

Office Staff

8

Click Save medication

Office Staff

Workflow #2: Manual Regimen Creation
Step

Action

Who Does This

1

Navigate to Combo Page for patient

Office Staff

2

Click Add Medication button

Office Staff

3

Select Treatment plan option

Office Staff

4

Enter regimen name

Office Staff

5

Add medications via drug search

Office Staff

6

Click Save regimen

Office Staff

Workflow #3: Edit Manually Entered Individual Medication
Step

Action

Who Does This

1

Select manually entered medication to edit

Office Staff

2

Make changes to medication details

Office Staff

3

Save changes

Office Staff

Workflow #4: Edit Manually Entered Regimen
Step

Action

Who Does This

1

Select manually entered regimen to edit

Office Staff

2

Edit regimen details or medications

Office Staff

3

Save changes

Office Staff

Decision Points
No decision points defined.

Services & Integration Points
CMM Service Dependencies
Service

What We Need From Them

Actions We Ask Them To Do

Medication Order Service

Manage medication and regimen CRUD operations and data provenance tracking

Not specified

FHIR Terminology Server

Provide drug search, autocomplete, and validation

Not specified

External Partners & Systems
No external partner dependencies.

Requirements Priority
In Scope Requirements
Requirement

Description

Manual Individual Medication Entry

Not specified

Manual Regimen Entry

Not specified

Editing of Manually Entered Medications

Not specified

Editing of Manually Entered Regimens

Not specified

Drug Search and Validation

Not specified

Data Provenance Tracking

Not specified

Audit Trail

Not specified

Visual Indicators

Not specified

Out of Scope (Won't Have)
Requirement

Description

Potential Value

Editing EHR-Sourced Medications

Not specified

Not specified

Editing EHR-Sourced Regimens

Not specified

Not specified

Notifications for Final Status with Write-Back

Not specified

Not specified

Notifications for Duplicate EHR Orders

Not specified

Not specified

Risks & Dependencies
Business Risks: None identified

Dependency: FHIR Terminology Server availability

Dependency: Edit Matched Medication workflow functionality

Appendix
Key Terms
No key terms defined.
