/**
 * Webflow + Supabase Authentication
 *
 * SETUP INSTRUCTIONS:
 * 1. Replace SUPABASE_URL and SUPABASE_ANON_KEY with your actual credentials
 * 2. In Webflow, add this code to your page's "Before </body> tag" custom code section
 * 3. Update the form field IDs to match your Webflow form
 */

// ==================== CONFIGURATION ====================
const SUPABASE_URL = 'https://hybddprcwlhqpelepkgd.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_b7oaO5MPqwDOr7Taopbcfw_uIPw5Ii0';

// ==================== INITIALIZE SUPABASE ====================
// Import Supabase client from CDN
import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// ==================== FORM HANDLING ====================
document.addEventListener('DOMContentLoaded', function() {
  // Get the form element
  // TODO: Update this selector to match your Webflow form
  const signUpForm = document.querySelector('[data-form="signup"]');

  if (!signUpForm) {
    console.error('Sign up form not found. Make sure to add data-form="signup" attribute to your form.');
    return;
  }

  // Prevent default Webflow form submission
  signUpForm.addEventListener('submit', async function(e) {
    e.preventDefault();
    e.stopPropagation();

    // Get form field values
    // TODO: Update these selectors to match your Webflow input field names/IDs
    const email = signUpForm.querySelector('[name="email"]')?.value;
    const password = signUpForm.querySelector('[name="password"]')?.value;
    const name = signUpForm.querySelector('[name="name"]')?.value; // Optional

    // Basic validation
    if (!email || !password) {
      showMessage('Please fill in all required fields.', 'error');
      return;
    }

    if (password.length < 6) {
      showMessage('Password must be at least 6 characters long.', 'error');
      return;
    }

    // Show loading state
    const submitButton = signUpForm.querySelector('[type="submit"]');
    const originalButtonText = submitButton.textContent;
    submitButton.textContent = 'Creating account...';
    submitButton.disabled = true;

    try {
      // Create user account with Supabase
      const { data, error } = await supabase.auth.signUp({
        email: email,
        password: password,
        options: {
          data: {
            name: name || null
          }
        }
      });

      if (error) throw error;

      // Success!
      console.log('Account created successfully:', data);
      showMessage('Account created successfully! Please check your email to verify your account.', 'success');

      // Clear the form
      signUpForm.reset();

      // Optional: Redirect to a success page or dashboard
      // setTimeout(() => {
      //   window.location.href = '/dashboard';
      // }, 2000);

    } catch (error) {
      console.error('Error creating account:', error);
      showMessage(error.message || 'An error occurred. Please try again.', 'error');
    } finally {
      // Reset button state
      submitButton.textContent = originalButtonText;
      submitButton.disabled = false;
    }
  });
});

// ==================== HELPER FUNCTIONS ====================
function showMessage(message, type) {
  // TODO: Customize this to match your Webflow design
  // You can style these messages or use Webflow's existing message elements

  // Check if there's an existing message div
  let messageDiv = document.querySelector('[data-message="auth"]');

  if (!messageDiv) {
    // Create a message div if it doesn't exist
    messageDiv = document.createElement('div');
    messageDiv.setAttribute('data-message', 'auth');
    messageDiv.style.padding = '12px 16px';
    messageDiv.style.marginTop = '16px';
    messageDiv.style.borderRadius = '8px';
    messageDiv.style.textAlign = 'center';

    const form = document.querySelector('[data-form="signup"]');
    form.parentNode.insertBefore(messageDiv, form.nextSibling);
  }

  // Set message and styling based on type
  messageDiv.textContent = message;
  messageDiv.style.display = 'block';

  if (type === 'error') {
    messageDiv.style.backgroundColor = '#fee2e2';
    messageDiv.style.color = '#991b1b';
    messageDiv.style.border = '1px solid #fca5a5';
  } else if (type === 'success') {
    messageDiv.style.backgroundColor = '#d1fae5';
    messageDiv.style.color = '#065f46';
    messageDiv.style.border = '1px solid #6ee7b7';
  }

  // Auto-hide after 5 seconds
  setTimeout(() => {
    messageDiv.style.display = 'none';
  }, 5000);
}
