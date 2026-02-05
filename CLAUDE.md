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
- **Home Page ID**: `6979ff30eed2ccd851ede40c`
- **Sign Up Page ID**: `697a0c172e92ec7735995524`

### Supabase Configuration
- **URL**: `https://hybddprcwlhqpelepkgd.supabase.co`
- **Anon Key**: `sb_publishable_b7oaO5MPqwDOr7Taopbcfw_uIPw5Ii0`
- Dashboard: https://app.supabase.com

### Form Field IDs

**Sign Up Page (`/sign-up`):**
- `email-input` - Email (required)
- `name-input` - Display name (optional)
- `password-input` - Password (required)
- `pets-input` - Number field (optional metadata)
- `signup-button` - Submit button

**Home Page (`/` - Login):**
- `login-email-input` - Email
- `login-password-input` - Password
- `login-button` - Submit button
- `login-message` - Status message display
- `login-section` - Container for login form (hidden after login)
- `user-info-section` - Container for user info (shown after login)
- `user-name-display` - Shows user's name
- `user-pets-display` - Shows user's pet count

## Adding JavaScript to Webflow (IMPORTANT)

### ❌ DO NOT USE: Webflow Scripts API

The `data_scripts_tool` (inline scripts) hosts files on Webflow's CDN which has **ORB (Opaque Response Blocking)** issues. Newly created scripts fail to load in browsers.

```javascript
// DON'T DO THIS - Scripts will fail with ORB errors
mcp__webflow__data_scripts_tool > add_inline_site_script  // ❌ BROKEN
```

### ✅ USE: element_builder + jsDelivr CDN

The correct pattern is:
1. **Host scripts on GitHub** → jsDelivr serves them with proper CORS headers
2. **Create `<script>` DOM element** via `element_builder` → Bypasses "custom code requires paid plan"

### Step-by-Step: Adding a Script to a Page

**1. Push your script to GitHub:**
```bash
git add your-script.js
git commit -m "Add script"
git push origin main
```

**2. Get the jsDelivr URL:**
```
https://cdn.jsdelivr.net/gh/kyle-sog/webflow-supabase-auth@main/your-script.js
```

**3. Switch to the target page in Designer:**
```javascript
mcp__webflow__de_page_tool
  siteId: "6979ff2feed2ccd851ede3fd"
  actions: [{switch_page: {page_id: "PAGE_ID_HERE"}}]
```

**4. Get the Body element ID:**
```javascript
mcp__webflow__element_tool
  siteId: "6979ff2feed2ccd851ede3fd"
  actions: [{get_all_elements: {query: "all", include_style_properties: false}}]
// Find the element with type: "Body"
```

**5. Create the script element:**
```javascript
mcp__webflow__element_builder
  siteId: "6979ff2feed2ccd851ede3fd"
  actions: [{
    parent_element_id: {component: "PAGE_ID", element: "BODY_ELEMENT_ID"},
    creation_position: "append",
    element_schema: {
      type: "DOM",
      set_dom_config: {dom_tag: "script"},
      set_attributes: {attributes: [
        {name: "type", value: "module"},
        {name: "src", value: "https://cdn.jsdelivr.net/gh/kyle-sog/webflow-supabase-auth@main/your-script.js"}
      ]}
    }
  }]
```

**6. Publish the site:**
```javascript
mcp__webflow__data_sites_tool
  actions: [{publish_site: {site_id: "6979ff2feed2ccd851ede3fd", publishToWebflowSubdomain: true, customDomains: []}}]
```

### Why This Works

| Approach | Works? | Why |
|----------|--------|-----|
| Webflow Scripts API | ❌ | ORB blocking on Webflow's CDN |
| Custom Code (UI) | ❌ | Requires paid Webflow site plan |
| DOM `<script>` element + jsDelivr | ✅ | No restrictions, proper CORS headers |

### GitHub Repository

- **Repo**: `kyle-sog/webflow-supabase-auth`
- **SSH**: `git@github-work:kyle-sog/webflow-supabase-auth.git`
- **jsDelivr base URL**: `https://cdn.jsdelivr.net/gh/kyle-sog/webflow-supabase-auth@main/`

### Current Scripts

| Script | jsDelivr URL | Page |
|--------|--------------|------|
| `webflow-auth.js` | `...@main/webflow-auth.js` | Sign Up |
| `webflow-login.js` | `...@main/webflow-login.js` | Home |

## Code Structure

The authentication scripts follow this pattern:
```javascript
import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';
const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

document.addEventListener('DOMContentLoaded', async function() {
  // Get elements by ID
  // Check for existing session
  // Add click handlers
  // Handle auth responses
});
```

## Important Gotchas

1. **DO NOT use Webflow Scripts API** - It has ORB blocking issues. Use element_builder + jsDelivr instead (see above)
2. **Email Field Required**: Supabase auth requires an email field - can't use username-only
3. **Element Types**: Use "DivBlock" not "Block" in element_builder
4. **Site ID Required**: Always pass explicitly - get from `data_sites_tool > list_sites`
5. **Publishing**: Must include `customDomains: []` array (even if empty)
6. **ES6 Modules**: Use `type="module"` for import statements
7. **Element IDs**: Input fields need `id` attributes for JavaScript targeting
8. **jsDelivr Caching**: Changes may take a few minutes to propagate; use purge URL if needed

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

### Test Sign Up (`/sign-up`):
1. Fill in: email, name, password, pets
2. Click "Sign Up"
3. Should see success message
4. Check email for confirmation link
5. Verify user appears in Supabase dashboard

### Test Login (`/`):
1. Enter email and password for existing confirmed user
2. Click "Log In"
3. Login section should hide
4. User info section should show with name and pet count

## Files in This Project

- `.env` - Supabase credentials (safe to commit - public keys)
- `webflow-auth.js` - Sign up script (served via jsDelivr)
- `webflow-login.js` - Login script (served via jsDelivr)
- `supabase/config.toml` - Local Supabase configuration
- `README.md` - User-facing setup instructions
- `CLAUDE.md` - This file (Claude Code integration guide)
- `TODO.md` - Development tasks and notes

## Notes

- The Supabase anon key is public by design - it's meant for client-side use
- Email confirmation is enabled by default in Supabase
- Scripts are hosted on GitHub and served via jsDelivr CDN
- To update a script: edit locally → commit → push to GitHub → jsDelivr auto-updates (may need cache purge)
- **Cache purge**: `https://purge.jsdelivr.net/gh/kyle-sog/webflow-supabase-auth@main/filename.js`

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
