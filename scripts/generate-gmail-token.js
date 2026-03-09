/**
 * Script to generate Gmail API token
 * This will open a browser for OAuth consent and save the token
 * 
 * Usage:
 *   node scripts/generate-gmail-token.js
 *   $env:CUSTOMER_EMAIL='custom@gmail.com'; node scripts/generate-gmail-token.js
 */

const { authenticate } = require('@google-cloud/local-auth');
const fs = require('fs').promises;
const path = require('path');

// Configuration - must match scopes in gmailHelper.js
const SCOPES = [
  'https://www.googleapis.com/auth/gmail.readonly',
  'https://www.googleapis.com/auth/gmail.modify',
  'https://www.googleapis.com/auth/gmail.labels',
  'https://mail.google.com/'
];
const profile = process.env.CUSTOMER_EMAIL;

// File paths
const GMAIL_TOKEN = path.join(__dirname, '../Tokens/GmailToken/credentials.json');
const AUTHORIZE_USER_TOKEN = path.join(__dirname, '../Tokens/GmailToken', `[${profile}]-StoredCredential.json`);

/**
 * Validate that credentials file exists
 */
async function validateCredentials() {
  try {
    await fs.access(GMAIL_TOKEN);
  } catch (error) {
    throw new Error(`Credentials file not found at: ${GMAIL_TOKEN}`);
  }
}

/**
 * Generate Gmail OAuth token
 */
async function generateToken() {
  console.log('━'.repeat(80));
  console.log('🔐 Gmail OAuth2 Token Generator');
  console.log('━'.repeat(80));
  console.log(`📧 Profile: ${profile}`);
  console.log(`📂 Gmail Token: ${GMAIL_TOKEN}`);
  console.log(`💾 Store Credentials  will be saved to: ${AUTHORIZE_USER_TOKEN}`);
  console.log('━'.repeat(80));
  console.log('\n📌 IMPORTANT: A browser window will open for authentication.');
  console.log('   Please sign in with the Gmail account that receives Autoleap emails.\n');

  try {
    // Validate credentials file exists
    await validateCredentials();

    // Authenticate using local auth (will open browser)
    console.log('🌐 Opening browser for authentication...\n');
    const client = await authenticate({
      scopes: SCOPES,
      keyfilePath: GMAIL_TOKEN,
    });

    if (!client.credentials) {
      throw new Error('Authentication failed - no credentials received');
    }

    // Read credentials file to get client details
    const content = await fs.readFile(GMAIL_TOKEN, 'utf8');
    const keys = JSON.parse(content);
    const key = keys.installed || keys.web;

    if (!key) {
      throw new Error('Invalid credentials file format - missing "installed" or "web" key');
    }

    // Prepare token payload
    const payload = JSON.stringify({
      type: 'authorized_user',
      client_id: key.client_id,
      client_secret: key.client_secret,
      refresh_token: client.credentials.refresh_token,
    }, null, 2);

    // Save token to file
    await fs.writeFile(AUTHORIZE_USER_TOKEN, payload, 'utf8');

    // Success message
    console.log('━'.repeat(80));
    console.log('✅ SUCCESS!');
    console.log('━'.repeat(80));
    console.log('✓ Authentication completed');
    console.log('✓ Store Credentials generated successfully');
    console.log(`✓ Store Credentials saved to: ${AUTHORIZE_USER_TOKEN}`);
    console.log('\n🔐 Granted Scopes:');
    console.log('   • gmail.readonly - Read emails');
    console.log('   • gmail.modify - Modify emails (move, archive)');
    console.log('   • gmail.labels - Manage labels');
    console.log('   • mail.google.com - Full Gmail access');
    console.log('━'.repeat(80));
    console.log('📧 You can now run Gmail email validation tests');
    console.log('━'.repeat(80));
    
  } catch (error) {
    console.error('\n━'.repeat(80));
    console.error('❌ ERROR:', error.message);
    console.error('━'.repeat(80));
    console.error('\nPossible issues:');
    console.error('  • Credentials file not found or invalid format');
    console.error('  • OAuth consent screen not completed');
    console.error('  • Network connectivity issues');
    console.error('  • Browser authentication cancelled by user');
    console.error('\n💡 Solutions:');
    console.error(`  • Verify Gmail Token file exists: ${GMAIL_TOKEN}`);
    console.error('  • Ensure you grant all permissions in the browser');
    console.error('  • Check your internet connection');
    console.error('  • Try running the script again');
    console.error('━'.repeat(80));
    process.exit(1);
  }
}

generateToken();
