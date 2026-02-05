# Webflow + Supabase Authentication

This project integrates Supabase authentication with your Webflow create account page.

## Setup Instructions

### 1. Store Your Credentials

Edit the `.env` file and add your Supabase credentials:

```env
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=your-anon-key-here
```

**To get these credentials:**
1. Go to [Supabase Dashboard](https://app.supabase.com)
2. Select your project
3. Click on **Project Settings** (gear icon)
4. Go to **API** section
5. Copy the **Project URL** and **anon public** key

### 2. Configure Your Webflow Form

In your Webflow Designer:

1. **Add a data attribute to your form:**
   - Select your form element
   - In the settings panel, add a custom attribute:
     - Name: `data-form`
     - Value: `signup`

2. **Name your form fields:**
   Make sure your input fields have the following `name` attributes:
   - Email field: `name="email"`
   - Password field: `name="password"`
   - Name field (optional): `name="name"`

### 3. Add the Code to Webflow

1. Open `webflow-auth.js`
2. Replace `YOUR_SUPABASE_URL_HERE` and `YOUR_SUPABASE_ANON_KEY_HERE` with your actual credentials
3. In Webflow Designer:
   - Go to Pages → Page Settings → Custom Code
   - Paste the entire code into the **Before </body> tag** section
   - Click Save

### 4. Configure Supabase Email Settings

By default, Supabase requires email confirmation. You can:

**Option A: Disable email confirmation (for testing)**
1. Go to Supabase Dashboard → Authentication → Providers
2. Click on Email
3. Turn OFF "Confirm email"

**Option B: Set up email confirmation (recommended for production)**
1. Configure your email templates in Supabase
2. Update the redirect URLs in your Supabase settings to point to your Webflow site

### 5. Update Redirect URLs in Supabase

1. Go to Supabase Dashboard → Authentication → URL Configuration
2. Update **Site URL** to your Webflow site URL (e.g., `https://yoursite.webflow.io`)
3. Add your Webflow URLs to **Redirect URLs**

## Testing

1. Publish your Webflow site
2. Navigate to your create account page
3. Fill in the form and submit
4. Check your browser console for any errors
5. Verify the user was created in Supabase Dashboard → Authentication → Users

## Common Issues

### Form not submitting
- Make sure you added the `data-form="signup"` attribute to your form
- Check that input fields have the correct `name` attributes

### "Invalid API key" error
- Double-check your Supabase URL and anon key are correct
- Make sure there are no extra spaces or quotes

### Email confirmation not working
- Check your Supabase email settings
- Verify redirect URLs are configured correctly

## Next Steps

Once account creation is working, you'll likely want to add:
- Login page
- Password reset functionality
- Protected pages that require authentication
- User profile management

Let me know if you need help with any of these!
