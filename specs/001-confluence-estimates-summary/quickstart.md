# Quickstart Guide: Technical Estimates Summary

**Feature**: Confluence Technical Estimates Summary
**Date**: 2025-11-06
**Audience**: Developers, Product Managers, Technical Leads

## Overview

Publish aggregated technical estimates to Confluence with intelligent rounding rules. The summary shows effort by category (Frontend, Backend, Infrastructure, etc.) with both precise and rounded totals optimized for planning cycles.

**What it does**:

- ✅ Aggregates component-level estimates by category
- ✅ Applies smart rounding rules (2-week, monthly, or quarterly increments)
- ✅ Generates clean Confluence pages with tables and charts
- ✅ Links back to detailed technical requirements
- ✅ Displays transparency (both precise and rounded values)

---

## Prerequisites

1. **Technical Requirements Document** with component estimates
2. **Confluence Page URL** configured for summary publishing
3. **API Access** (or Claude Desktop with MCP server configured)

---

## Quick Start (MCP Tool - Recommended)

### Step 1: Configure Confluence Summary Page

Create a blank Confluence page for the summary, then update your technical requirements document:

```typescript
// Via MCP tool: update_technical_requirements
{
  "technical_requirements_id": "550e8400-e29b-41d4-a716-446655440000",
  "updates": {
    "confluenceSummaryPageUrl": "https://confluence.example.com/pages/789012"
  }
}
```

### Step 2: Add Component Estimates

Add estimates to your technical requirements document:

```typescript
// Via MCP tool: update_technical_requirements
{
  "technical_requirements_id": "550e8400-e29b-41d4-a716-446655440000",
  "updates": {
    "componentEstimates": {
      "components": [
        {
          "id": "a1b2c3d4-e5f6-4a5b-8c7d-9e0f1a2b3c4d",
          "name": "User Login API",
          "category": "Backend",
          "estimateInDays": 5,
          "displayEstimate": "1 week",
          "notes": "Includes OAuth2 integration"
        },
        {
          "id": "b2c3d4e5-f6a7-5b6c-9d8e-0f1a2b3c4d5e",
          "name": "Login Page UI",
          "category": "Frontend",
          "estimateInDays": 3,
          "displayEstimate": "3 days"
        },
        {
          "id": "c3d4e5f6-a7b8-6c7d-0e9f-1a2b3c4d5e6f",
          "name": "CI/CD Pipeline",
          "category": "Infrastructure",
          "estimateInDays": 7,
          "displayEstimate": "1 week"
        }
      ]
    }
  }
}
```

### Step 3: Publish Summary

```typescript
// Via MCP tool: technical_estimates_summary_publish
{
  "technical_requirements_id": "550e8400-e29b-41d4-a716-446655440000"
}
```

**Output**:

```json
{
  "success": true,
  "page_url": "https://confluence.example.com/pages/789012",
  "component_count": 3,
  "categories": 3,
  "grand_total_precise": "2.1 weeks",
  "grand_total_rounded": "4 weeks"
}
```

### Step 4: View in Confluence

Open the `page_url` in your browser to see the published summary.

---

## Quick Start (REST API)

### Step 1: Configure Summary Page URL

```bash
curl -X PATCH \
  http://localhost:3000/api/technical-requirements/550e8400-e29b-41d4-a716-446655440000 \
  -H 'Content-Type: application/json' \
  -d '{
    "confluenceSummaryPageUrl": "https://confluence.example.com/pages/789012"
  }'
```

### Step 2: Add Component Estimates

```bash
curl -X PATCH \
  http://localhost:3000/api/technical-requirements/550e8400-e29b-41d4-a716-446655440000 \
  -H 'Content-Type: application/json' \
  -d '{
    "componentEstimates": {
      "components": [
        {
          "id": "a1b2c3d4-e5f6-4a5b-8c7d-9e0f1a2b3c4d",
          "name": "User Login API",
          "category": "Backend",
          "estimateInDays": 5,
          "displayEstimate": "1 week"
        }
      ]
    }
  }'
```

### Step 3: Publish Summary

```bash
curl -X POST \
  http://localhost:3000/api/technical-requirements/550e8400-e29b-41d4-a716-446655440000/publish-estimates-summary \
  -H 'Content-Type: application/json'
```

**Response**:

```json
{
  "success": true,
  "pageUrl": "https://confluence.example.com/pages/789012",
  "summary": {
    "componentCount": 1,
    "categories": 1,
    "grandTotal": {
      "precise": "1 week",
      "rounded": "2 weeks"
    }
  }
}
```

---

## Understanding Rounding Rules

### Rule 1: Less than 2 months → Round to 2-week increments

| Precise Total | Rounded Total | Explanation                           |
| ------------- | ------------- | ------------------------------------- |
| 3 days        | 2 weeks       | Rounds up to nearest 2-week increment |
| 1 week        | 2 weeks       | Exactly 1 week rounds up to 2 weeks   |
| 3 weeks       | 4 weeks       | Rounds up from 3 to 4 weeks           |
| 5 weeks       | 6 weeks       | Rounds up from 5 to 6 weeks           |

### Rule 2: 2-6 months → Conditional monthly rounding

| Precise Total      | Rounded Total | Explanation                         |
| ------------------ | ------------- | ----------------------------------- |
| 2 months exactly   | 2 months      | No rounding needed                  |
| 2 months + 1 week  | 2 months      | Less than 2 weeks over → round down |
| 2 months + 2 weeks | 3 months      | 2+ weeks over → round up            |
| 3 months + 3 days  | 3 months      | Less than 2 weeks over → round down |

### Rule 3: 6+ months → Round to nearest quarter

| Precise Total    | Rounded Total | Explanation                    |
| ---------------- | ------------- | ------------------------------ |
| 6 months exactly | 2 quarters    | Exactly 6 months = 2 quarters  |
| 7 months         | 2 quarters    | 2.33 quarters rounds down to 2 |
| 8 months         | 3 quarters    | 2.67 quarters rounds up to 3   |
| 12 months        | 4 quarters    | Exactly 1 year = 4 quarters    |

---

## Sample Confluence Output

### Executive Summary Table

| Category       | Components | Precise Total  | Rounded Total | Rounding Rule                       |
| -------------- | ---------- | -------------- | ------------- | ----------------------------------- |
| Frontend       | 5          | 6.5 weeks      | 8 weeks       | <2mo: round to 2-week increments    |
| Backend        | 8          | 3.2 months     | 3 months      | 2-6mo: round down (1 week over)     |
| Infrastructure | 3          | 2 weeks        | 2 weeks       | <2mo: already 2-week increment      |
| **Total**      | **16**     | **4.6 months** | **5 months**  | **2-6mo: round up (2+ weeks over)** |

### Category Breakdown

#### Frontend Components

| Component       | Estimate |
| --------------- | -------- |
| Login Page      | 3 days   |
| Dashboard UI    | 2 weeks  |
| Settings Page   | 5 days   |
| Profile Page    | 1 week   |
| Navigation Menu | 2 days   |

#### Backend Components

| Component               | Estimate |
| ----------------------- | -------- |
| Authentication API      | 1 week   |
| User Management Service | 2 weeks  |
| Authorization Service   | 1 week   |
| Session Management      | 3 days   |
| API Gateway             | 1 week   |
| Database Migrations     | 2 days   |
| Error Handling          | 3 days   |
| Logging Infrastructure  | 2 days   |

---

## Common Use Cases

### Use Case 1: Sprint Planning

**Scenario**: Product manager needs to estimate how many sprints required for a feature.

**Solution**:

1. Add component estimates for all planned work
2. Publish summary to get rounded total in weeks
3. Divide by sprint velocity (e.g., 2 weeks per sprint)

**Example**:

- Rounded total: 8 weeks
- Sprint velocity: 2 weeks/sprint
- **Result**: 4 sprints needed

---

### Use Case 2: Resource Allocation

**Scenario**: Tech lead needs to assign components across team members.

**Solution**:

1. View category breakdown in Confluence
2. Assign categories to team members based on expertise
3. Use component-level estimates for task distribution

**Example**:

- Frontend (8 weeks) → UI Developer
- Backend (3 months) → 2 Backend Developers (1.5 months each)
- Infrastructure (2 weeks) → DevOps Engineer

---

### Use Case 3: Stakeholder Reporting

**Scenario**: Executive wants high-level effort summary for roadmap planning.

**Solution**:

1. Publish estimates summary
2. Share Confluence link with executive
3. They see rounded totals optimized for planning

**Example**:

- Precise: 4.6 months
- Rounded: 5 months
- **Report**: "Feature requires 5 months of development effort"

---

## Troubleshooting

### Error: "Confluence summary page URL is required"

**Problem**: You haven't configured where to publish the summary.

**Solution**:

```bash
# Via API
curl -X PATCH \
  http://localhost:3000/api/technical-requirements/{id} \
  -d '{"confluenceSummaryPageUrl": "https://confluence.example.com/pages/YOUR_PAGE_ID"}'

# Via MCP
update_technical_requirements({
  technical_requirements_id: "{id}",
  updates: { confluenceSummaryPageUrl: "https://confluence.example.com/pages/YOUR_PAGE_ID" }
})
```

---

### Error: "No component estimates found in document"

**Problem**: The technical requirements document doesn't have any estimates yet.

**Solution**: Add estimates using the update API/tool (see Step 2 above).

---

### Error: "Validation failed: Invalid category"

**Problem**: Component has category value not in the allowed list.

**Solution**: Use one of the predefined categories:

- `Frontend`
- `Backend`
- `Infrastructure`
- `Data`
- `Testing`
- `Integration`

---

### Page doesn't update in Confluence

**Problem**: Cache or permissions issue.

**Solution**:

1. Check Confluence permissions (must have edit access to page)
2. Refresh browser (Ctrl+F5 / Cmd+Shift+R)
3. Verify page ID in URL is correct
4. Check API logs for Confluence errors

---

## Advanced Usage

### Bulk Component Import

For large features, prepare estimates in a spreadsheet then import via API:

```typescript
const components = [
  { name: 'Component 1', category: 'Frontend', estimateInDays: 5 },
  { name: 'Component 2', category: 'Backend', estimateInDays: 10 },
  // ... 50 more components
];

await fetch(`/api/technical-requirements/${id}`, {
  method: 'PATCH',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    componentEstimates: {
      components: components.map(c => ({
        id: uuidv4(),
        ...c,
        displayEstimate: formatDuration(c.estimateInDays),
      })),
    },
  }),
});
```

---

### Re-Publishing After Updates

When estimates change, simply call publish again:

```bash
curl -X POST \
  http://localhost:3000/api/technical-requirements/{id}/publish-estimates-summary
```

The Confluence page will be updated with new values.

---

### Linking Summary to Detailed Requirements

The summary automatically includes a link back to the full technical requirements document. Ensure `confluencePageUrl` is set on the technical requirements:

```typescript
{
  "confluencePageUrl": "https://confluence.example.com/pages/123456",  // Full details
  "confluenceSummaryPageUrl": "https://confluence.example.com/pages/789012"  // Summary
}
```

---

## Next Steps

1. **Add Estimates**: Update your technical requirements with component estimates
2. **Configure Page**: Set `confluenceSummaryPageUrl` for your document
3. **Publish**: Call `publish-estimates-summary` endpoint or MCP tool
4. **Share**: Send Confluence link to stakeholders
5. **Iterate**: Update estimates as planning evolves, re-publish as needed

---

## Related Documentation

- [Data Model](./data-model.md) - Detailed entity definitions
- [REST API Contract](./contracts/rest-api-contract.md) - Full API specification
- [Research](./research.md) - Design decisions and rationale
- [Implementation Plan](./plan.md) - Technical implementation details

---

## Support

**Issues**: Report bugs or request features via GitHub issues
**Questions**: Contact technical lead or product manager
**Documentation**: See main README.md for full system documentation
