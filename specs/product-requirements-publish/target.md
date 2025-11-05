# Product Requirements Document

# Manual Medication and Regimen Entry

**Initiative ID**: 57d1056c-44f2-4638-b495-9c2844b342cb
**Document Status**: Draft
**Product Owner**: @Sean Byom
**Created**: 2025-11-03
**Priority**: HIGH

---

## Summary

- **User Roles**: 1 (Office Staff)
- **UI Screens/Components**: 4 (1 enhanced screen, 3 new components)
- **Key Workflows**: 4 MVP workflows
- **Internal Services**: 2 (Medication Order Service, FHIR Terminology Server)
- **External Integrations**: 0

### Missing Requirements

| Missing Requirement                                                                               | Answer | Answered By | Answered On |
| ------------------------------------------------------------------------------------------------- | ------ | ----------- | ----------- |
| What is the expected user volume for Office Staff within the next year?                           |        |             |             |
| What is the expected usage frequency for manual medication entry?                                 |        |             |             |
| Are there specific Epic workflow requirements beyond unfinalized orders?                          |        |             |             |
| What validation checks are required before removing medications with linked prior authorizations? |        |             |             |
| What are the specific visual indicator designs for manually entered medications?                  |        |             |             |

---

## Problem & Solution

### Problem Statement

Currently, the CoverMyMeds platform has complete dependency on EHR data extraction for medication information, creating workflow blockages when EHR data is unavailable. Users cannot conduct any platform services—including prior authorizations, benefit verifications, and manufacturer enrolled services—when EHR synchronization is unavailable. This is particularly challenging for Epic users where unfinalized orders may not be extracted from the EHR, and for any provider organization experiencing EHR integration issues or technical downtime. Without a fallback mechanism for medication data, the entire platform becomes unusable during these scenarios.

**Who has this problem and how painful is it?**

- **Primary sufferer**: Office Staff at provider organizations experience complete workflow blockage when EHR data is unavailable, preventing them from servicing patients and initiating any downstream CoverMyMeds services
- **Secondary impact**: Patients face delays in therapy initiation and potential abandonment; Biopharma partners experience reduced platform utilization and delayed time-to-therapy

### Solution Overview

Enable Office Staff to manually enter and manage medications and regimens directly within the CoverMyMeds platform, eliminating dependency on EHR data availability. Users will be able to create individual medications or complete treatment regimens through a guided workflow that includes drug search with type-ahead autocomplete, validation against a drug database, and the ability to edit or remove manually entered data. All manually entered data will be visually distinguished from EHR-sourced data with clear indicators and tracking of data provenance.

**User-Facing Capabilities:**

- Create individual medications with drug search and validation
- Create treatment regimens with multiple medications
- Edit and manage manually entered medications and regimens
- Link/unlink medications to regimens
- Visual indicators distinguishing manual vs EHR-sourced data
- Remove medications and regimens with validation checks

**Core Services:**

- Medication Order Service for CRUD operations and data provenance tracking
- FHIR Terminology Server for drug search, autocomplete, and validation
- Integration with existing audit and access control infrastructure

### Assumptions

- Drug database (FHIR Terminology Server) is available and functional for integration with type-ahead search and validation
- Edit Matched Medication workflow is functional for re-assigning prior authorizations when medications need to be removed
- Users understand regimen structures and clinical relationships between medications
- Platform audit and access control services (RBAC, Audit Service) are operational and do not require modification for this feature
- Provider Search/Address Book functionality is excluded from MVP scope

### Success Metrics

| Success Indicator                             | Leading Indicators                                                                                                                | Lagging Indicators                                                                                                                            |
| --------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| Platform continuity during EHR unavailability | Manual medication entry feature adoption rate; Number of manual entries per user session; Time spent in manual entry workflow     | Reduction in workflow abandonment due to missing medication data; Platform uptime during EHR data unavailability                              |
| User workflow efficiency                      | User satisfaction scores for manual entry workflows; Error rates during manual entry; Completion rates for manual entry workflows | Increased platform usage during EHR synchronization issues; User retention rates; Support ticket reduction related to missing medication data |

---

## Users & Stakeholders

### User Roles & Goals

| User Type    | What They Need To Do                                                                                                                                                                                                                                                                                                                                                                       | Anticipated User Volume | Usage Frequency | Network Category |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------- | --------------- | ---------------- |
| Office Staff | Manually create individual medications with drug search and validation; Create treatment regimens with multiple medications; Edit manually entered medications including linking to regimens and removal; Edit manually entered regimens including adding/removing medications; Search and select drugs from FHIR terminology server; Track and view data provenance (manual vs EHR entry) | Not specified           | Not specified   | Provider         |

---

## Access & Permissions

### User Access Matrix

| User Type    | Can Do                                                                                                                                                                                                                                                                                                                                                                       | Cannot Do                                                                                                                                                                                                                      |
| ------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Office Staff | Create individual medications; Create treatment regimens; Edit manually entered medications; Edit manually entered regimens; Link medications to manually created regimens; Unlink medications from manually created regimens; Remove manually entered medications (with validation checks); Remove manually entered regimens (with validation checks); Search drug database | Edit medications with EHR as original source; Edit regimens with EHR as original source; Remove medications linked to active prior authorizations without reassignment; Access provider search/address book (not in MVP scope) |

---

## User Interface Requirements

### Screen Inventory

| Screen Name                                 | Type                 | Purpose                                                                                                                                | Users        |
| ------------------------------------------- | -------------------- | -------------------------------------------------------------------------------------------------------------------------------------- | ------------ |
| Combo Page                                  | Screen (Enhancement) | Display patient medications and treatment plans; Add "Add Medication" button; Show manually entered medications with visual indicators | Office Staff |
| Add a new treatment plan or medication form | Component            | Allow user to select between adding a treatment plan or individual medication                                                          | Office Staff |
| Add a new medication form                   | Component            | Create individual medications with drug search, autocomplete, and optional regimen linking                                             | Office Staff |
| Add a new treatment plan form               | Component            | Create medication regimens with regimen name and multiple medications via drug search                                                  | Office Staff |

### Screen Details

#### Screen: Combo Page (Enhancement)

**Data Displayed:**

| Data Element             | Description                                                         |
| ------------------------ | ------------------------------------------------------------------- |
| Patient medications      | List of all medications (EHR-sourced and manually entered)          |
| Treatment plans/regimens | List of all regimens with associated medications                    |
| Visual indicators        | Icons or badges distinguishing manually entered vs EHR-sourced data |
| Data provenance          | Source indicator (EHR or Manual) for each medication/regimen        |

**User Actions:**

| Action                           | Description                                         |
| -------------------------------- | --------------------------------------------------- |
| Add Medication                   | Opens "Add a new treatment plan or medication" form |
| View medication details          | Navigate to detailed view of medication             |
| Edit manually entered medication | Opens edit form for manually created medications    |
| Edit manually entered regimen    | Opens edit form for manually created regimens       |

#### Component: Add a new treatment plan or medication form

**Data Displayed:**

| Data Element      | Description                                                                  |
| ----------------- | ---------------------------------------------------------------------------- |
| Selection options | Radio buttons or similar for "Treatment plan" vs "Medication"                |
| Informational tip | Message indicating manually entered medications will not be reflected in EHR |

**User Actions:**

| Action        | Description                                    |
| ------------- | ---------------------------------------------- |
| Select option | Choose between Treatment plan or Medication    |
| Continue      | Proceed to appropriate form based on selection |
| Cancel        | Return to Combo Page without creating entry    |

#### Component: Add a new medication form

**Data Displayed:**

| Data Element               | Description                                                                                |
| -------------------------- | ------------------------------------------------------------------------------------------ |
| Informational message      | "Adding a new medication will create a new medication section on the patient details page" |
| Informational tip          | Message indicating manually entered medications will not be reflected in EHR               |
| Drug search field          | Type-ahead autocomplete field for drug selection                                           |
| Drug search suggestions    | Real-time suggestions from FHIR terminology server                                         |
| Treatment plan selector    | Optional field to link medication to existing manually-added regimen                       |
| Treatment plan suggestions | Type-ahead suggestions for manually created regimens                                       |
| Validation errors          | Error messages for missing or invalid data                                                 |

**User Actions:**

| Action                    | Description                                                                                |
| ------------------------- | ------------------------------------------------------------------------------------------ |
| Search for drug           | Type in drug search field to get autocomplete suggestions                                  |
| Select drug               | Choose drug from suggestion list to populate field                                         |
| Search for treatment plan | Type in treatment plan field to get autocomplete suggestions for manually created regimens |
| Select treatment plan     | Choose regimen from suggestion list to link medication                                     |
| Save medication           | Validate and create new medication entry                                                   |
| Go back                   | Return to selection form                                                                   |

#### Component: Add a new treatment plan form

**Data Displayed:**

| Data Element               | Description                                                               |
| -------------------------- | ------------------------------------------------------------------------- |
| Regimen name field         | Text input for naming the treatment plan                                  |
| Informational tip          | Message indicating manually entered regimens will not be reflected in EHR |
| Multiple medication fields | Repeated drug search fields for adding multiple medications to regimen    |
| Drug search suggestions    | Real-time suggestions from FHIR terminology server for each medication    |
| Validation errors          | Error messages for missing or invalid data                                |

**User Actions:**

| Action                         | Description                                                 |
| ------------------------------ | ----------------------------------------------------------- |
| Enter regimen name             | Name the treatment plan                                     |
| Add medications                | Search and select multiple drugs to include in regimen      |
| Remove medication from regimen | Delete a medication from the regimen being created          |
| Save regimen                   | Validate and create new regimen with associated medications |
| Cancel                         | Return to Combo Page without creating regimen               |

---

## Workflows & Processes

### Workflow Definitions

| Workflow Name                               | Frequency     | Volume        | Starting Point                                                                 | Success Endpoint                                                                                                   |
| ------------------------------------------- | ------------- | ------------- | ------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------ |
| Manual Individual Medication Creation       | Not specified | Not specified | Office Staff clicks "Add Medication" button on Combo Page                      | Medication saved and displayed on Combo Page with visual indicator for manual entry                                |
| Manual Regimen Creation                     | Not specified | Not specified | Office Staff selects "Treatment plan" option and continues from selection form | Regimen with multiple medications saved and displayed on Combo Page with visual indicators                         |
| Edit Manually Entered Individual Medication | Not specified | Not specified | Office Staff selects manually entered medication to edit from Combo Page       | Medication changes saved (edit details, link/unlink to regimen, or remove) and reflected on Combo Page             |
| Edit Manually Entered Regimen               | Not specified | Not specified | Office Staff selects manually entered regimen to edit from Combo Page          | Regimen changes saved (edit details, add/remove medications, or remove entire regimen) and reflected on Combo Page |

### Workflow Steps Detail

#### Workflow #1: Manual Individual Medication Creation

| Step | Action                                                                                     | Who Does This |
| ---- | ------------------------------------------------------------------------------------------ | ------------- |
| 1    | Navigate to Combo Page for patient                                                         | Office Staff  |
| 2    | Click "Add Medication" button                                                              | Office Staff  |
| 3    | Select "Medication" option from selection form                                             | Office Staff  |
| 4    | Click "Continue"                                                                           | Office Staff  |
| 5    | Enter drug name in search field and view type-ahead suggestions                            | Office Staff  |
| 6    | Select matching drug from suggestions                                                      | Office Staff  |
| 7    | Optionally search for and select existing manually-added treatment plan to link medication | Office Staff  |
| 8    | Click "Save medication"                                                                    | Office Staff  |
| 9    | View newly created medication on Combo Page with manual entry indicator                    | Office Staff  |

#### Workflow #2: Manual Regimen Creation

| Step | Action                                                                                 | Who Does This |
| ---- | -------------------------------------------------------------------------------------- | ------------- |
| 1    | Navigate to Combo Page for patient                                                     | Office Staff  |
| 2    | Click "Add Medication" button                                                          | Office Staff  |
| 3    | Select "Treatment plan" option from selection form                                     | Office Staff  |
| 4    | Click "Continue"                                                                       | Office Staff  |
| 5    | Enter regimen name                                                                     | Office Staff  |
| 6    | Enter first drug name in search field and view type-ahead suggestions                  | Office Staff  |
| 7    | Select matching drug from suggestions                                                  | Office Staff  |
| 8    | Repeat drug search and selection for additional medications in regimen                 | Office Staff  |
| 9    | Click "Save regimen"                                                                   | Office Staff  |
| 10   | View newly created regimen with medications on Combo Page with manual entry indicators | Office Staff  |

#### Workflow #3: Edit Manually Entered Individual Medication

| Step | Action                                                                      | Who Does This |
| ---- | --------------------------------------------------------------------------- | ------------- |
| 1    | Navigate to Combo Page and locate manually entered medication               | Office Staff  |
| 2    | Select medication to edit                                                   | Office Staff  |
| 3    | Make changes to medication details (drug selection, treatment plan linking) | Office Staff  |
| 4    | OR: Select option to unlink from current regimen                            | Office Staff  |
| 5    | OR: Select option to remove medication (validation check for linked PAs)    | Office Staff  |
| 6    | Save changes                                                                | Office Staff  |
| 7    | View updated medication on Combo Page                                       | Office Staff  |

#### Workflow #4: Edit Manually Entered Regimen

| Step | Action                                                                         | Who Does This |
| ---- | ------------------------------------------------------------------------------ | ------------- |
| 1    | Navigate to Combo Page and locate manually entered regimen                     | Office Staff  |
| 2    | Select regimen to edit                                                         | Office Staff  |
| 3    | Edit regimen name or details                                                   | Office Staff  |
| 4    | Add new medications to regimen via drug search                                 | Office Staff  |
| 5    | Remove medications from regimen (validation check for linked PAs)              | Office Staff  |
| 6    | Unlink medications from regimen                                                | Office Staff  |
| 7    | OR: Remove entire regimen (validation check for linked PAs on all medications) | Office Staff  |
| 8    | Save changes                                                                   | Office Staff  |
| 9    | View updated regimen on Combo Page                                             | Office Staff  |

### Decision Points

| Decision                                    | Information Needed                                                                       | Outcomes                                                           | Decision Maker |
| ------------------------------------------- | ---------------------------------------------------------------------------------------- | ------------------------------------------------------------------ | -------------- |
| Add Treatment Plan vs Individual Medication | User's clinical workflow needs                                                           | User proceeds to treatment plan form OR individual medication form | Office Staff   |
| Link medication to existing regimen         | Available manually-created regimens for patient                                          | Medication created standalone OR linked to regimen                 | Office Staff   |
| Remove medication with linked PA            | Prior authorization status for medication; Edit Matched Medication workflow availability | Reassign PA to different medication then remove OR cancel removal  | Office Staff   |
| Remove regimen with linked PAs              | Prior authorization status for all medications in regimen                                | Reassign all PAs then remove regimen OR cancel removal             | Office Staff   |

---

## Services & Integration Points

### CMM Service Dependencies

| Service                  | What We Need From Them                                                   | Actions We Ask Them To Do                                                                                                                                                                                                                                                                              |
| ------------------------ | ------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Medication Order Service | Patient context, medication data, regimen data, data provenance metadata | Create individual medications; Create regimens with multiple medications; Update medication details; Update regimen details; Add medications to regimens; Remove medications from regimens; Delete medications (with validation); Delete regimens (with validation); Track data source (EHR vs manual) |
| FHIR Terminology Server  | Drug search queries, partial drug names                                  | Provide type-ahead autocomplete suggestions for drugs; Validate drug selections against database; Return structured drug data                                                                                                                                                                          |

### External Partners & Systems

No external partners or systems are required for MVP scope.

---

## Requirements Priority

### In Scope Requirements

| Requirement                                        | Description                                                                                                                                                                                              |
| -------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Manual Individual Medication Entry                 | Create individual medications with drug search from FHIR terminology server and ability to link to manually created regimen                                                                              |
| Manual Regimen Entry                               | Create treatment regimens with regimen name and multiple associated medications with drug search validation                                                                                              |
| Editing of Manually Entered Individual Medications | Edit details, link to regimen, unlink from regimen, and remove (with validation checks for linked PAs) manually created individual medications                                                           |
| Editing of Manually Entered Regimens               | Edit regimen details, add medications to regimens, unlink medications from regimens, edit medications within regimens, and remove medications or entire regimens (with validation checks for linked PAs) |
| Drug Search, Autocomplete, & Validation            | Integration with FHIR terminology server for type-ahead search and real-time validation during entry                                                                                                     |
| Data Provenance Tracking                           | Track and display whether medication/regimen data originated from EHR or manual entry                                                                                                                    |
| Audit Trail                                        | Track changes and actions performed including who made the change, what was changed, and when                                                                                                            |
| Onscreen Visual Indicators                         | Visual indicators and tooltips on manually entered medications and regimens with instructions about downstream workflow impacts                                                                          |

### Future Capabilities

| Requirement                                    | Description                                                                                                             | Potential Value                                                                     |
| ---------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| Provider Search & Address Book                 | Integration or development of provider database for search and validation                                               | Enable complete provider information management alongside medication data           |
| Editing of EHR-Sourced Medications             | Edit existing medications with original source of EHR                                                                   | Allow users to correct or update EHR-sourced data when errors are detected          |
| Editing of EHR-Sourced Regimens                | Edit existing regimens with original source of EHR                                                                      | Allow users to modify EHR-sourced treatment plans when changes are needed           |
| Notifications for Final Status with Write-Back | Notify users when final status received for manually entered medications/regimens and EHR write-back integration exists | Prompt users to review and match to EHR orders for write-back capability            |
| Notifications for Duplicate EHR Orders         | Notify users when EHR ingests order duplicative of manually entered medication/regimen                                  | Prompt users to review and merge/remove manually entered data to prevent duplicates |
| Bulk Group and Add to Regimen                  | Give users ability to bulk select manually entered medications on Combo Page and link to existing regimen or create new | Improve efficiency for managing multiple medications at once                        |

---

## Risks & Dependencies

**Business risks:**

- Users may prefer manual entry over fixing EHR integration issues, potentially creating long-term data quality problems
- Manual entry could lead to discrepancies between CoverMyMeds data and EHR data if not properly reconciled
- Increased manual entry may impact downstream processes that expect EHR-sourced data

**Dependencies:**

- FHIR Terminology Server must be available and functional for drug search and validation
- Edit Matched Medication workflow must support reassigning prior authorizations during medication removal
- Platform audit and RBAC services must be operational
- Combo Page must support enhancements for "Add Medication" button and visual indicators

---

## Appendix

### Key Terms

| Term                     | Definition                                                                                       | Context                                                                               |
| ------------------------ | ------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------- |
| Manual Entry             | Medication or regimen data entered directly by users rather than extracted from EHR              | Used throughout to distinguish data source and apply appropriate visual indicators    |
| Treatment Plan           | Synonym for medication regimen; collection of related medications                                | Used in UI to describe regimens in user-friendly language                             |
| Regimen                  | Group of medications that are clinically related and managed together                            | Used interchangeably with treatment plan; represents the structured data model        |
| Data Provenance          | Tracking of the source of data (EHR vs manual entry)                                             | Critical for audit trail, visual indicators, and edit permissions                     |
| Visual Indicator         | UI element (icon, badge, tooltip) that distinguishes manually entered data from EHR-sourced data | Displayed on Combo Page and throughout medication management workflows                |
| Validation Check         | System verification before allowing destructive actions like medication removal                  | Prevents removal of medications with active prior authorizations without reassignment |
| Combo Page               | Existing screen in USP that displays patient medications and treatment plans                     | Enhanced in this initiative to support manual entry                                   |
| FHIR Terminology Server  | Internal service providing drug database search and validation                                   | Provides type-ahead autocomplete for drug selection                                   |
| Medication Order Service | Internal service managing medication and regimen CRUD operations                                 | New service or enhancement to existing service for handling manual entry              |
