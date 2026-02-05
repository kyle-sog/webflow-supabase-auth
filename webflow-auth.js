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
  // Get the input fields by their IDs
  const emailInput = document.getElementById('email-input');
  const nameInput = document.getElementById('name-input');
  const passwordInput = document.getElementById('password-input');
  const petsInput = document.getElementById('pets-input');
  const signUpButton = document.getElementById('signup-button');

  if (!emailInput || !passwordInput || !signUpButton) {
    console.error('Required form elements not found. Make sure email-input, password-input, and signup-button exist.');
    return;
  }

  // Add click handler to the sign up button
  signUpButton.addEventListener('click', async function(e) {
    e.preventDefault();
    e.stopPropagation();

    // Get form field values
    const email = emailInput.value.trim();
    const name = nameInput?.value.trim() || '';
    const password = passwordInput.value;
    const pets = petsInput?.value || 0;

    // Basic validation
    if (!email || !password) {
      showMessage('Please fill in all required fields.', 'error');
      return;
    }

    if (password.length < 6) {
      showMessage('Password must be at least 6 characters long.', 'error');
      return;
    }

    // Validate email format
    if (!email.includes('@') || !email.includes('.')) {
      showMessage('Please enter a valid email address.', 'error');
      return;
    }

    // Show loading state
    const originalButtonText = signUpButton.textContent;
    signUpButton.textContent = 'Creating account...';
    signUpButton.style.pointerEvents = 'none';
    signUpButton.style.opacity = '0.6';

    try {
      // Create user account with Supabase
      const { data, error } = await supabase.auth.signUp({
        email: email,
        password: password,
        options: {
          data: {
            name: name,
            pets: parseInt(pets) || 0
          }
        }
      });

      if (error) throw error;

      // Success!
      console.log('Account created successfully:', data);
      showMessage('Account created successfully! Please check your email to verify your account.', 'success');

      // Clear the form
      emailInput.value = '';
      if (nameInput) nameInput.value = '';
      passwordInput.value = '';
      if (petsInput) petsInput.value = '';

      // Optional: Redirect to a success page or dashboard
      // setTimeout(() => {
      //   window.location.href = '/dashboard';
      // }, 2000);

    } catch (error) {
      console.error('Error creating account:', error);
      showMessage(error.message || 'An error occurred. Please try again.', 'error');
    } finally {
      // Reset button state
      signUpButton.textContent = originalButtonText;
      signUpButton.style.pointerEvents = 'auto';
      signUpButton.style.opacity = '1';
    }
  });
});

// ==================== HELPER FUNCTIONS ====================
function showMessage(message, type) {
  // Check if there's an existing message div
  let messageDiv = document.querySelector('[data-message="auth"]');

  if (!messageDiv) {
    // Create a message div if it doesn't exist
    messageDiv = document.createElement('div');
    messageDiv.setAttribute('data-message', 'auth');
    messageDiv.style.padding = '12px 16px';
    messageDiv.style.marginTop = '16px';
    messageDiv.style.marginBottom = '16px';
    messageDiv.style.borderRadius = '8px';
    messageDiv.style.textAlign = 'center';
    messageDiv.style.fontFamily = 'system-ui, -apple-system, sans-serif';
    messageDiv.style.fontSize = '14px';

    // Insert after the signup button
    const signUpButton = document.getElementById('signup-button');
    if (signUpButton && signUpButton.parentNode) {
      signUpButton.parentNode.insertBefore(messageDiv, signUpButton.nextSibling);
    }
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
