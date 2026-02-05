/**
 * Webflow + Supabase Login
 */

// ==================== CONFIGURATION ====================
const SUPABASE_URL = 'https://hybddprcwlhqpelepkgd.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_b7oaO5MPqwDOr7Taopbcfw_uIPw5Ii0';

// ==================== INITIALIZE SUPABASE ====================
import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// ==================== FORM HANDLING ====================
document.addEventListener('DOMContentLoaded', async function() {
  // Get elements
  const loginSection = document.getElementById('login-section');
  const userInfoSection = document.getElementById('user-info-section');
  const loginButton = document.getElementById('login-button');
  const emailInput = document.getElementById('login-email-input');
  const passwordInput = document.getElementById('login-password-input');
  const messageEl = document.getElementById('login-message');
  const userNameDisplay = document.getElementById('user-name-display');
  const userPetsDisplay = document.getElementById('user-pets-display');

  if (!loginButton || !emailInput || !passwordInput) {
    console.error('Required form elements not found');
    return;
  }

  // Hide user info section initially
  if (userInfoSection) {
    userInfoSection.style.display = 'none';
  }

  // Check if user is already logged in
  const { data: { session } } = await supabase.auth.getSession();
  if (session) {
    showUserInfo(session.user);
  }

  // Show user info function
  function showUserInfo(user) {
    if (loginSection) loginSection.style.display = 'none';
    if (userInfoSection) userInfoSection.style.display = 'block';

    const userName = user.user_metadata?.name || 'User';
    const userPets = user.user_metadata?.pets || 0;

    if (userNameDisplay) userNameDisplay.textContent = 'Name: ' + userName;
    if (userPetsDisplay) userPetsDisplay.textContent = 'Pets: ' + userPets;
  }

  // Add click handler to login button
  loginButton.addEventListener('click', async function(e) {
    e.preventDefault();
    e.stopPropagation();

    const email = emailInput.value.trim();
    const password = passwordInput.value;

    if (!email || !password) {
      showMessage('Please fill in all fields', 'error');
      return;
    }

    // Show loading state
    const originalButtonText = loginButton.textContent;
    loginButton.textContent = 'Logging in...';
    loginButton.style.pointerEvents = 'none';
    loginButton.style.opacity = '0.6';

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email,
        password: password
      });

      if (error) throw error;

      console.log('Login successful:', data);
      showMessage('Login successful!', 'success');
      showUserInfo(data.user);

    } catch (error) {
      console.error('Login error:', error);
      showMessage(error.message || 'Login failed', 'error');
    } finally {
      loginButton.textContent = originalButtonText;
      loginButton.style.pointerEvents = 'auto';
      loginButton.style.opacity = '1';
    }
  });
});

// ==================== HELPER FUNCTIONS ====================
function showMessage(message, type) {
  const messageEl = document.getElementById('login-message');
  if (!messageEl) return;

  messageEl.textContent = message;
  messageEl.style.display = 'block';
  messageEl.style.padding = '12px';
  messageEl.style.marginTop = '12px';
  messageEl.style.borderRadius = '4px';

  if (type === 'error') {
    messageEl.style.backgroundColor = '#fee2e2';
    messageEl.style.color = '#991b1b';
  } else if (type === 'success') {
    messageEl.style.backgroundColor = '#d1fae5';
    messageEl.style.color = '#065f46';
  }

  setTimeout(() => {
    messageEl.style.display = 'none';
  }, 5000);
}
