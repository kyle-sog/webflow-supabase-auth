# TODO

## High Priority

### Migrate to GitHub Pages Hosting

**Why**: Currently using Webflow inline scripts which creates two sources of truth (local `webflow-auth.js` + Webflow API). External hosting gives us single source of truth and better version control.

**Current Setup**:
- `webflow-auth.js` - Local reference file (~150 lines, documented)
- Webflow inline script - Minified version (~30 lines) registered via API
- These are NOT in sync!

**Goal**: Host script on GitHub Pages, Webflow references it via `<script src="...">` tag

#### Steps to Migrate

1. **Set up GitHub Pages**
   ```bash
   # Option A: Use gh-pages branch
   git checkout -b gh-pages
   git push origin gh-pages
   # Enable in repo Settings → Pages → Source: gh-pages branch

   # Option B: Use main branch /docs folder
   mkdir docs
   mv webflow-auth.js docs/
   # Enable in repo Settings → Pages → Source: main branch /docs folder
   ```

2. **Add Version to Filename**
   ```bash
   # For cache busting
   mv webflow-auth.js webflow-auth-v1.0.0.js
   ```

3. **Update Script to Not Need Module Type**
   - Current script uses ES6 `import` which needs `type="module"`
   - Rewrite to load Supabase library dynamically (like v2.0.0 currently does)
   - Or add Supabase library as separate script tag first

4. **Get GitHub Pages URL**
   - After enabling, URL will be: `https://[username].github.io/[repo]/webflow-auth-v1.0.0.js`
   - Or with custom domain: `https://[domain]/webflow-auth-v1.0.0.js`

5. **Add Script to Webflow via Designer (not API)**
   - Open Webflow Designer
   - Go to Page Settings for Sign Up page
   - Add to "Before </body> tag" custom code:
   ```html
   <script src="https://[username].github.io/[repo]/webflow-auth-v1.0.0.js"></script>
   ```

6. **Remove Inline Scripts from Webflow**
   ```javascript
   // Clean up old inline scripts via API
   mcp__webflow__data_scripts_tool > delete_all_page_scripts
   ```

7. **Update Deployment Workflow**
   - Edit `webflow-auth.js` locally
   - Test changes
   - Commit to main branch
   - Merge/push to gh-pages branch
   - Webflow automatically uses updated script (may need cache clear)

#### Alternative: Use a CDN
Instead of GitHub Pages, could use:
- jsDelivr (serves GitHub files via CDN automatically)
  - URL: `https://cdn.jsdelivr.net/gh/[username]/[repo]@[branch]/webflow-auth.js`
  - No setup needed if repo is public!
- Cloudflare Pages
- Netlify

#### Benefits After Migration
- ✅ Single source of truth (git)
- ✅ Proper version control
- ✅ Easy rollbacks
- ✅ No character limits
- ✅ Standard deployment workflow
- ✅ Better for team collaboration

---

## Medium Priority

### Add Email Field Styling
- Current email field has default browser styling
- Should match existing Name/Password/Pets fields
- Add appropriate Webflow classes/styles

### Improve Error Messages
- Currently using `alert()` - not very polished
- Create styled error/success message elements in Webflow
- Update script to show/hide these elements

### Add Form Validation UI
- Show validation errors inline (not just alerts)
- Highlight invalid fields
- Show password strength indicator

### Email Confirmation Flow
- Currently requires email confirmation (Supabase default)
- Document the user flow
- Consider adding "check your email" page/message
- Or disable email confirmation for testing (Supabase settings)

---

## Low Priority

### Add Login Functionality
- Create login page in Webflow
- Add login script
- Handle session management
- Protected pages (redirect if not logged in)

### Add Password Reset
- Forgot password flow
- Reset password page
- Email templates

### User Profile Management
- View/edit profile page
- Update email, name, pets count
- Change password

### Better Error Handling
- Network errors
- Rate limiting
- User-friendly messages

---

## Documentation Improvements

### Update CLAUDE.md
- Document the current inline script approach
- Add troubleshooting section
- Include common errors and fixes

### Create User Guide
- How users sign up
- Email confirmation process
- Troubleshooting for end users

---

## Technical Debt

### Script Version Management
- Currently have `supabase_auth` (v1.0.0) and `supabase_auth_v2` (v2.0.0)
- Should clean up v1 once v2 is confirmed working
- Document versioning strategy

### Test the Current Implementation
- Verify signup works end-to-end
- Check email confirmation flow
- Test error cases (duplicate email, weak password, etc.)
- Verify user data (name, pets) saves correctly

---

## Notes

- Remember: Supabase anon key is PUBLIC by design (safe to commit)
- Webflow inline scripts have 2000 character limit
- Current working script is `supabase_auth_v2` (v2.0.0)
