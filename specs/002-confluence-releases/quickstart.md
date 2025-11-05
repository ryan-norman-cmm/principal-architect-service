# Quickstart: Publish Initiative Releases to Confluence

**Branch**: `002-confluence-releases` | **Date**: 2025-11-05

## Overview

This guide shows you how to publish initiative releases to Confluence using the MCP tool from Claude Desktop or any MCP client.

## Prerequisites

1. **Initiative release exists**: You must have created an initiative release using the `create_initiative_releases` tool
2. **Confluence page exists**: You must have manually created a Confluence page where you want to publish the release
3. **Confluence page URL set**: You must have set the `confluencePageUrl` on the initiative release using the `update_initiative_releases` tool

## Quick Start (5 minutes)

### Step 1: Create an Initiative Release

Use the `create_initiative_releases` MCP tool in Claude Desktop:

```
Please create an initiative release for my project with:
- Initiative name: "Q1 2025 Product Launch"
- Initiative ID: "INIT-2025-Q1"
- Total releases: 3
- Target release: "MVP Phase 1"

Include 3 releases:
1. REL-001: User Authentication (MVP, priority 9.5)
2. REL-002: Dashboard (MVP, priority 8.0)
3. REL-003: Advanced Analytics (CONDITIONAL, priority 6.5)
```

Claude will call `create_initiative_releases` and return the initiative release with an `id` (UUID).

**Example Response**:

```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "metadata": {
    "initiative_name": "Q1 2025 Product Launch",
    ...
  }
}
```

### Step 2: Create a Confluence Page

1. Go to your Confluence space
2. Click "Create" → "Blank page"
3. Set a title (e.g., "Q1 2025 Release Plan")
4. Save the page (you can leave the content empty)
5. Copy the page URL from your browser

**Example URL**: `https://your-domain.atlassian.net/wiki/spaces/PRODUCT/pages/123456/Q1+2025+Release+Plan`

### Step 3: Set the Confluence Page URL

Use the `update_initiative_releases` tool:

```
Please update initiative release 550e8400-e29b-41d4-a716-446655440000
to set the Confluence page URL to:
https://your-domain.atlassian.net/wiki/spaces/PRODUCT/pages/123456/Q1+2025+Release+Plan
```

Claude will call `update_initiative_releases` with:

```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "confluencePageUrl": "https://your-domain.atlassian.net/wiki/spaces/PRODUCT/pages/123456/Q1+2025+Release+Plan"
}
```

### Step 4: Publish to Confluence

Use the `publish_initiative_releases` tool:

```
Please publish initiative release 550e8400-e29b-41d4-a716-446655440000 to Confluence
```

Claude will call `publish_initiative_releases` with:

```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000"
}
```

**Success Response**:

```json
{
  "success": true,
  "pageUrl": "https://your-domain.atlassian.net/wiki/spaces/PRODUCT/pages/123456/Q1+2025+Release+Plan"
}
```

### Step 5: View in Confluence

Click the `pageUrl` link to view your published release in Confluence. You'll see:

1. **Initiative Overview** (top section)

   - Info panel with metadata
   - Initiative name, ID, total releases, target release

2. **Release Overview** (middle section)

   - Summary table with all releases (7 columns)
   - Key insights (fastest path, optional enhancements, blockers, decision gates)

3. **Detailed Releases** (bottom section)
   - One section per release with full details
   - Scope, validation, technical surface, delivery, dependencies

## MCP Tool Reference

### publish_initiative_releases

**Description**: Publish a initiative release document to an existing Confluence page. The initiative release must have a `confluencePageUrl` set (use `update_initiative_releases` with `confluencePageUrl` field first). This will overwrite the existing page content with the formatted initiative release document.

**Input Schema**:

```json
{
  "type": "object",
  "properties": {
    "id": {
      "type": "string",
      "description": "The UUID of the initiative release to publish"
    }
  },
  "required": ["id"]
}
```

**Success Response**:

```json
{
  "success": true,
  "pageUrl": "https://..."
}
```

**Error Response**:

```json
{
  "success": false,
  "error": "Error message"
}
```

## Common Use Cases

### Republishing After Updates

If you update the initiative release data and want to republish:

```
I updated the release priorities. Please republish initiative release 550e8400-e29b-41d4-a716-446655440000
```

The Confluence page will be updated with the latest data. The page title and URL remain unchanged.

### Publishing Multiple Releases

To publish multiple initiative releases, call the tool for each one:

```
Please publish these initiative releases to Confluence:
1. 550e8400-e29b-41d4-a716-446655440000
2. 660e8400-e29b-41d4-a716-446655440001
3. 770e8400-e29b-41d4-a716-446655440002
```

Claude will execute the `publish_initiative_releases` tool three times sequentially.

### Publishing to Different Confluence Spaces

Each initiative release can be published to a different Confluence space by setting different `confluencePageUrl` values:

```
Update initiative release 550e8400-e29b-41d4-a716-446655440000 to publish to:
https://your-domain.atlassian.net/wiki/spaces/ENGINEERING/pages/123456/Technical+Release

Update initiative release 660e8400-e29b-41d4-a716-446655440001 to publish to:
https://your-domain.atlassian.net/wiki/spaces/PRODUCT/pages/789012/Product+Release
```

## Troubleshooting

### Error: "Confluence page URL is required"

**Cause**: You haven't set the `confluencePageUrl` on the initiative release.

**Solution**: Use `update_initiative_releases` to set the URL first (see Step 3 above).

### Error: "Invalid Confluence page URL format"

**Cause**: The URL doesn't match the expected Confluence page pattern `/pages/\d+/`.

**Solution**: Make sure you copied the full page URL from Confluence, including the page ID number.

**Valid Examples**:

- `https://domain.atlassian.net/wiki/spaces/SPACE/pages/123456/Page+Title`
- `https://domain.atlassian.net/wiki/pages/123456`

**Invalid Examples**:

- `https://domain.atlassian.net/wiki/spaces/SPACE` (no page ID)
- `https://domain.atlassian.net/wiki` (no page ID)

### Error: "Initiative release with ID ... not found"

**Cause**: The initiative release ID doesn't exist in the file storage.

**Solution**: Use `list_initiative_releases` to see all available releases and their IDs.

### Error: "Confluence API error - Page not found or access denied"

**Cause**: The Confluence page was deleted, or the API credentials don't have access to it.

**Solutions**:

1. Verify the page still exists in Confluence (open the URL in your browser)
2. Check that the Confluence API credentials have write access to the space
3. Verify the page hasn't been moved to a different space

### Publishing is Slow (>15 seconds)

**Cause**: Large initiative releases with 50+ detailed releases.

**Solutions**:

1. Split the initiative into multiple releases (group by category: MVP, CONDITIONAL, DEFER)
2. Reduce the number of optional fields (technical_surface, delivery, etc.)
3. Check your network connection to Confluence

## Best Practices

### 1. Use Descriptive Page Titles

Create Confluence pages with clear, descriptive titles that match your initiative:

- ✅ "Q1 2025 Product Launch - Release Plan"
- ✅ "Mobile App Redesign - Initiative Releases"
- ❌ "Untitled" or "New Page"

The page title is NOT managed by the publish tool - set it manually in Confluence.

### 2. Organize by Space

Group related initiative releases in the same Confluence space:

- Engineering initiatives → Engineering space
- Product initiatives → Product space
- Cross-functional initiatives → Program Management space

### 3. Update Before Publishing

Make all your updates to the initiative release data first, then publish once:

```
1. Update initiative release with new priorities
2. Update initiative release with revised metrics
3. Publish to Confluence (single operation)
```

This is more efficient than publishing after each small change.

### 4. Keep Pages Organized

Use Confluence page hierarchy to organize multiple releases:

```
📄 Q1 2025 Initiatives (parent page)
  ├── 📄 Mobile App Releases
  ├── 📄 Web Platform Releases
  └── 📄 Infrastructure Releases
```

### 5. Link Related Documentation

After publishing, manually add links in Confluence to related docs:

- Link to the full requirements document
- Link to the technical design doc
- Link to the project plan or roadmap

## What Gets Published

The published Confluence document includes:

### Initiative Overview

- Initiative name and ID
- Total number of releases
- Target release milestone
- Creation and last updated dates

### Release Overview

- **Summary table** with 7 columns: Release ID, Name, Sequence, Priority Score, User Capability, Category, Dependencies
- **Key Insights**:
  - Fastest path to value
  - Optional enhancements
  - Critical blockers
  - Decision gates

### Detailed Releases (for each release)

- **Basic Info**: Category, priority score, value summary, sequencing rationale
- **Scoring Breakdown** (if provided): User value, learning potential, technical risk reduction, dependency minimal
- **Scope**: User capabilities, excluded capabilities
- **Validation**: Hypothesis, metrics, success criteria, failure action
- **Technical Surface** (if provided): Integrations, FHIR resources, workflows, biggest risk
- **Delivery** (if provided): Deployment approach, rollback criteria
- **Dependencies** (if provided): Prerequisite releases, parallel releases, blocking items

## What Does NOT Get Published

- Initiative release ID (internal UUID - not useful for stakeholders)
- File storage metadata (internal system data)
- Empty optional sections (omitted to keep document clean)
- Confluence page title (managed separately in Confluence)

## Next Steps

After publishing:

1. **Share the link** with your team and stakeholders
2. **Review in Confluence** to ensure the formatting looks good
3. **Add comments** in Confluence for feedback and discussion
4. **Update and republish** as the initiative evolves

For more details on the implementation, see:

- [data-model.md](./data-model.md) - Detailed mapper and publisher design
- [research.md](./research.md) - ADF structure decisions and best practices
- [contracts/publish-initiative-releases.openapi.yaml](./contracts/publish-initiative-releases.openapi.yaml) - API contract
