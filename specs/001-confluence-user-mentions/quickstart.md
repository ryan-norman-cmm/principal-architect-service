# Quickstart: Confluence User Mention Linking

**Feature**: 001-confluence-user-mentions
**Date**: 2025-11-13
**For**: Developers implementing and testing user mention resolution

## Overview

This guide helps you test the Confluence user mention linking feature locally. You'll learn how to set up the environment, create test ADRs with mentions, and verify that mentions become clickable user links in Confluence.

---

## Prerequisites

1. **Confluence Cloud Access**

   - Active Confluence Cloud workspace
   - User account with API access
   - Permission to view user profiles

2. **API Token**

   - Generate at: https://id.atlassian.com/manage-profile/security/api-tokens
   - Keep secure - never commit to git

3. **Test Confluence Page**
   - Create a test page in your workspace
   - Note the page URL (you'll extract the ID)

---

## Environment Setup

### 1. Configure Confluence Credentials

Create or update `.env` file (git-ignored):

```bash
# Confluence Configuration
CONFLUENCE_BASE_URL="https://your-domain.atlassian.net"
CONFLUENCE_EMAIL="your-email@company.com"
CONFLUENCE_API_TOKEN="your-api-token-here"
CONFLUENCE_SPACE_KEY="YourSpaceKey"
CONFLUENCE_PARENT_PAGE_ID="123456789"
```

**Getting your space key and page ID**:

1. Navigate to any page in your space
2. URL format: `https://{domain}.atlassian.net/wiki/spaces/{SPACE_KEY}/pages/{PAGE_ID}/Page+Title`
3. Extract SPACE_KEY and PAGE_ID from URL

### 2. Install Dependencies

```bash
# Install new dependency
npm install fastest-levenshtein

# Install project dependencies
npm install
```

### 3. Build the Project

```bash
# Build affected projects
npx nx affected:build
```

---

## Running Tests

### Unit Tests

Test individual components in isolation:

```bash
# Test user resolution service
npx nx test confluence-client --testNamePattern="UserResolutionService"

# Test mention parser
npx nx test confluence-client --testNamePattern="TextWithMentionsParser"

# Test ADF mapper with mentions
npx nx test confluence-client --testNamePattern="ADRToADFMapper.*mention"
```

### Integration Tests

Test end-to-end flows with real Confluence API:

```bash
# Requires CONFLUENCE_* env vars to be set
npx nx test product-initiatives-api --testNamePattern="adr mention publishing"
```

**Note**: Integration tests make real API calls to Confluence. Ensure:

- Valid credentials in `.env`
- Test page exists
- API rate limits won't be hit

---

## Manual Testing Workflow

### Step 1: Create Test ADR with Mentions

Using the MCP tool or API directly:

```typescript
// Example ADR with mentions
const testADR = {
  title: 'Test ADR - User Mentions',
  status: 'draft',
  overview: {
    businessDrivers: ['Testing user mentions'],
    strategicAlignment: ['Quality'],
    owner: '@john.doe', // ← Mention in owner field
    priority: 'LOW',
    description: 'This ADR tests @jane.smith mentions in text', // ← Mention in description
  },
  problemStatement: {
    need: 'We need to verify mentions work',
    challenge: 'Team member @robert.lee needs to review this', // ← Mention in challenge
    decisionRequired: 'Approve the mention feature',
  },
  options: [
    {
      optionIndex: 1,
      name: 'Option A',
      overview: 'Discussed with @mary.johnson', // ← Mention in option
      keyBenefits: ['Simple'],
      keyRisks: ['None'],
    },
  ],
  confluencePageUrl:
    'https://your-domain.atlassian.net/wiki/spaces/TEST/pages/123456789/Test+Page',
};
```

### Step 2: Publish to Confluence

```bash
# Start the API server
npx nx serve product-initiatives-api

# In another terminal, use MCP tool or curl:
curl -X POST http://localhost:3000/api/adrs \
  -H "Content-Type: application/json" \
  -d @test-adr.json

# Publish to Confluence
curl -X POST http://localhost:3000/api/adrs/{adrId}/publish
```

### Step 3: Verify in Confluence

1. **Open the Confluence page** from `confluencePageUrl`

2. **Check owner field** (in page properties table):

   - Should show clickable `@john.doe` mention
   - Click should navigate to John's user profile

3. **Check text fields** (in problem statement, overview, options):

   - All @-mentions should be clickable
   - `@jane.smith`, `@robert.lee`, `@mary.johnson` should link to profiles

4. **Check fallback behavior** (add invalid mention):
   - Create ADR with `@nonexistent.user`
   - Publish
   - Verify shows as plain text "nonexistent.user" (no @ symbol)

---

## Testing Scenarios

### Scenario 1: Exact Match

**Setup**: User exists with exact username

```typescript
owner: '@john.doe';
```

**Expected**:

- Resolves to accountId immediately
- Cache hit on second publish
- Shows as clickable mention in Confluence

### Scenario 2: Fuzzy Match (Levenshtein Distance 1-2)

**Setup**: Typo in username

```typescript
owner: '@jon.doe'; // Missing 'h' in john
```

**Expected**:

- Finds "john.doe" with Levenshtein distance 1
- Resolves to accountId
- Shows as clickable mention

### Scenario 3: No Match (Distance > 2)

**Setup**: Username too different or doesn't exist

```typescript
owner: '@johndoe'; // No dot separator
```

**Expected**:

- Distance > 2, no match
- Returns null accountId
- Shows as plain text "johndoe" (no @)

### Scenario 4: Multiple Mentions

**Setup**: ADR with 10 unique mentions

```typescript
overview: {
  description: `
    Team: @user1, @user2, @user3
    Reviewers: @user4, @user5, @user6
    Stakeholders: @user7, @user8, @user9, @user10
  `;
}
```

**Expected**:

- All valid mentions resolve
- Single batch API call (future optimization)
- All cached for subsequent publishes
- Publish completes in < 3 seconds

### Scenario 5: Cache Performance

**Setup**: Publish same ADR twice

```bash
# First publish
curl -X POST .../publish  # Cache miss, API calls

# Second publish
curl -X POST .../publish  # Cache hit, no API calls
```

**Expected**:

- First: ~2 seconds (API calls)
- Second: < 1 second (cache hits)
- Cache stats show 100% hit rate

---

## Debugging Tips

### Check Confluence API Connectivity

```bash
# Test connection
curl -X GET "https://your-domain.atlassian.net/wiki/rest/api/user/current" \
  -H "Authorization: Basic $(echo -n 'email:token' | base64)" \
  -H "Accept: application/json"
```

**Expected**: Returns your user info

### Test User Search Manually

```bash
# Search for user
curl -X GET "https://your-domain.atlassian.net/wiki/rest/api/search/user?cql=user.fullname~\"john\"" \
  -H "Authorization: Basic $(echo -n 'email:token' | base64)" \
  -H "Accept: application/json"
```

**Expected**: Returns matching users

### Check Cache Statistics

Add logging to `UserResolutionService`:

```typescript
const stats = userResolution.getCacheStats();
console.log('Cache stats:', stats);
// { size: 5, hits: 8, misses: 2, hitRate: 80 }
```

### Enable Debug Logging

Set environment variable:

```bash
LOG_LEVEL=debug npx nx serve product-initiatives-api
```

Look for log entries:

- `[UserResolution] Resolving user: john.doe`
- `[UserResolution] Cache hit for: john.doe`
- `[UserResolution] API call for: jane.smith`
- `[UserResolution] Levenshtein distance: 1 (john.doe → jon.doe)`

---

## Common Issues

### Issue: "User not found"

**Symptom**: All mentions show as plain text

**Possible Causes**:

1. User doesn't exist in Confluence workspace
2. Privacy settings hide user from search
3. Incorrect username format

**Solution**:

- Verify user exists in Confluence
- Check exact spelling of displayName
- Try searching directly in Confluence UI

### Issue: Rate Limit (429)

**Symptom**: `429 Too Many Requests` errors

**Solution**:

- Implement exponential backoff (already in code)
- Reduce test frequency
- Wait for rate limit reset (check `Retry-After` header)
- Use cache more effectively

### Issue: Email addresses not resolving

**Symptom**: `@user@domain.com` doesn't match

**Cause**: Email search not supported by Confluence API

**Solution**:

- Use display name instead
- Update ADR to use username format: `@john.doe`

### Issue: Slow publishing

**Symptom**: Publishing takes > 5 seconds

**Causes**:

1. Too many unique mentions (> 20)
2. Cache misses requiring API calls
3. Network latency

**Solutions**:

- Check cache hit rate
- Implement batch lookup (future optimization)
- Verify network connection

---

## Performance Benchmarks

Expected performance targets:

| Metric                              | Target  | Actual (measure yours) |
| ----------------------------------- | ------- | ---------------------- |
| Single user resolution (cache hit)  | < 1ms   | \_\_\_                 |
| Single user resolution (cache miss) | < 500ms | \_\_\_                 |
| 10 mentions (all cached)            | < 100ms | \_\_\_                 |
| 10 mentions (all uncached)          | < 3s    | \_\_\_                 |
| Cache hit rate (after initial)      | > 80%   | \_\_\_%                |
| Publish with 5 mentions             | < 2s    | \_\_\_                 |

---

## Next Steps

After completing quickstart testing:

1. **Review test results** - Ensure all scenarios pass
2. **Check code coverage** - Should be > 80%
3. **Verify constitution compliance** - All requirements met
4. **Update CLAUDE.md** - Document new technologies
5. **Run `/speckit.tasks`** - Generate implementation tasks
6. **Begin TDD implementation** - Red-Green-Refactor workflow

---

## Support

**Documentation**:

- [Confluence User Search API](https://developer.atlassian.com/cloud/confluence/rest/v1/api-group-users/)
- [fastest-levenshtein](https://www.npmjs.com/package/fastest-levenshtein)
- [Feature Spec](./spec.md)
- [Implementation Plan](./plan.md)
- [Data Model](./data-model.md)

**Troubleshooting**:

- Check `.env` configuration
- Verify Confluence API access
- Review error logs
- Test API endpoints manually with curl
