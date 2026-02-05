# Claude Code Integration Guide

This document helps Claude Code (and developers) quickly connect to and work with this Webflow + Supabase project.

## Connecting to Webflow Designer

### Initial Setup (One-time)
1. Add Webflow MCP server:
   ```bash
   claude mcp add-json "webflow" '{"command":"npx","args":["mcp-remote","https://mcp.webflow.com/sse"]}'
   ```

2. Restart Claude Code to load the MCP server

### Each Session
1. Use ToolSearch to load Webflow tools:
   ```
   ToolSearch query="webflow"
   ```

2. **CRITICAL**: Always call `mcp__webflow__webflow_guide_tool` first before using any other Webflow tools

3. Attempt a Designer action to get authorization link:
   ```javascript
   mcp__webflow__de_page_tool > switch_page
   ```
   This will return an error with a link like:
   ```
   https://chief-engineer-kyle---sandbox.design.webflow.com?app=[hash]
   ```

4. User clicks the link to authorize Designer connection

5. Retry the Designer action - it should now work

### Key Webflow Tools
- **Data APIs**: REST API calls (sites, pages, scripts, CMS)
- **Designer APIs**: Live UI manipulation (elements, styles, assets)
- `mcp__webflow__de_page_tool` - Switch pages, create pages
- `mcp__webflow__element_tool` - Get/select elements, update attributes
- `mcp__webflow__element_builder` - Create new elements (max 3 levels deep)
- `mcp__webflow__data_scripts_tool` - Register and apply custom JavaScript

## Project Details

### Site Information
- **Name**: Chief Engineer Kyle - Sandbox
- **Site ID**: `6979ff2feed2ccd851ede3fd`
- **Sign Up Page ID**: `697a0c172e92ec7735995524`

### Supabase Configuration
- **URL**: `https://hybddprcwlhqpelepkgd.supabase.co`
- **Anon Key**: `sb_publishable_b7oaO5MPqwDOr7Taopbcfw_uIPw5Ii0`
- Dashboard: https://app.supabase.com

### Form Field IDs
- `email-input` - Email (required)
- `name-input` - Display name (optional)
- `password-input` - Password (required)
- `pets-input` - Number field (optional metadata)
- `signup-button` - Submit button

## Supabase Integration Pattern

### Adding Authentication Script to Webflow

The authentication is implemented via an inline script registered in Webflow:

1. **Register the script** (inline, ES6 module):
```javascript
mcp__webflow__data_scripts_tool
  actions: [{add_inline_site_script: {
    site_id: "6979ff2feed2ccd851ede3fd",
    request: {
      displayName: "Supabase Auth",
      sourceCode: "<script type=\"module\">...</script>",
      version: "1.0.0"
    }
  }}]
```

2. **Apply to page**:
```javascript
mcp__webflow__data_scripts_tool
  actions: [{upsert_page_script: {
    page_id: "697a0c172e92ec7735995524",
    scripts: [{
      id: "supabase_auth",
      version: "1.0.0",
      location: "footer"
    }]
  }}]
```

### Code Structure
The authentication code follows this pattern:
```javascript
import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';
const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// Add click handler to signup button
signUpButton.addEventListener('click', async (e) => {
  const { data, error } = await supabase.auth.signUp({
    email: emailInput.value,
    password: passwordInput.value,
    options: {
      data: { name, pets }
    }
  });
});
```

## Important Gotchas

1. **Email Field Required**: Supabase auth requires an email field - can't use username-only
2. **Element Types**: Use "DivBlock" not "Block" in element_builder
3. **Site ID Required**: Always pass explicitly - get from `data_sites_tool > list_sites`
4. **Publishing**: Must include `customDomains: []` array (even if empty)
5. **Script Limits**: Inline scripts limited to 2000 characters
6. **ES6 Modules**: Use `type="module"` for import statements
7. **Element IDs**: Input fields need `id` attributes for JavaScript targeting

## Quick Reference Commands

```bash
# List all sites
mcp__webflow__data_sites_tool
  actions: [{list_sites: {}}]

# List pages in site
mcp__webflow__data_pages_tool
  actions: [{list_pages: {site_id: "..."}}]

# Switch to page in Designer
mcp__webflow__de_page_tool
  actions: [{switch_page: {page_id: "..."}}]
  siteId: "..."

# Get all elements on current page
mcp__webflow__element_tool
  actions: [{get_all_elements: {query: "all", include_style_properties: false}}]
  siteId: "..."

# Publish site
mcp__webflow__data_sites_tool
  actions: [{publish_site: {
    site_id: "...",
    publishToWebflowSubdomain: true,
    customDomains: []
  }}]
```

## Testing the Integration

1. **Open Designer Link**: Get authorization link and click it
2. **View Sign Up Page**: Navigate to /sign-up on published site
3. **Test Signup Flow**:
   - Fill in: email, name, password, pets
   - Click "Sign Up"
   - Should see success message
   - Check email for confirmation link
   - Verify user appears in Supabase dashboard

## Files in This Project

- `.env` - Supabase credentials (safe to commit - public keys)
- `webflow-auth.js` - Full authentication code (reference/documentation)
- `supabase/config.toml` - Local Supabase configuration
- `README.md` - User-facing setup instructions
- `CLAUDE.md` - This file (Claude Code integration guide)

## Notes

- The Supabase anon key is public by design - it's meant for client-side use
- Email confirmation is enabled by default in Supabase
- The actual script running on Webflow is the minified version in their CDN
- To update the script, register a new version and update the page script reference
- Current working script version: `supabase_auth_v4` (v4.0.0)

## Important: Email Enumeration Prevention (Security Feature)

Supabase (like most modern auth systems) prevents email enumeration attacks by returning **success for duplicate signups**.

### What Happens When Signing Up With Existing Email:
1. Supabase checks if email exists in database
2. Finds existing user (confirmed or unconfirmed)
3. Returns `{ error: null, user: {...} }` (success response!)
4. Does NOT create duplicate in database
5. May send email notification to existing user

### Why This Happens:
- **Security**: Prevents attackers from discovering registered emails
- **Standard Practice**: GitHub, Google, AWS, etc. all do this
- **Same Message**: Both new and existing emails get "Check your email" message

### Database Constraint:
```sql
CREATE UNIQUE INDEX users_email_partial_key
ON auth.users USING btree (email)
WHERE (is_sso_user = false)
```

This constraint prevents actual duplicates in the database, but the API returns success to hide whether an email exists.

### Implication for Error Handling:
- ❌ Cannot reliably detect duplicate emails client-side
- ✅ "Success! Check your email" is correct for all signups
- ✅ Duplicate email errors only appear in server logs
- ✅ This is expected behavior, not a bug

### Testing Duplicate Email Detection:
You cannot test this from the client side - it's intentionally hidden. The database constraint works correctly (only 1 user per email), but the API response doesn't reveal if email already exists.
