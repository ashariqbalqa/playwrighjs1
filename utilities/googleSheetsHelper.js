const fs = require('fs');
const path = require('path');
const process = require('process');
const { authenticate } = require('@google-cloud/local-auth');
const { google } = require('googleapis');
const tester = process.env.TESTER;

/**
 * @typedef {Object} Helpers
 * @property {function(string, string): void} logStep - Log a test step with status ('success', 'error', 'warning', 'info')
 */

class GoogleSheetsHelper {
  /**
   * @param {Helpers} [helpers=null] - Optional helpers object with logStep function
   */
  constructor(helpers = null) {
    // Configuration constants
    this.SPREADSHEET_ID = '1cmxIKQEojRy7wXqS_kyDoHMDogTs7JzPKJLHEYum8nw';
    this.SHEET_NAME =  tester ? `PROFILE-${tester}` : 'PROFILE-JENKINS';
    this.SCOPES = ['https://www.googleapis.com/auth/spreadsheets.readonly'];
    this.GOOGLESHEET_TOKEN_PATH = path.join(__dirname, '../Tokens/googleSheetsToken/StoredCredential.json');
    this.AUTHORIZE_USER_TOKEN_PATH = path.join(__dirname, '../Tokens/googleSheetsToken/credentials.json');
    this.helpers = helpers;
  }
  
  /**
   * Internal logging method - uses helpers.logStep only
   */
  log(message, status = 'info') {
    if (this.helpers && this.helpers.logStep) {
      this.helpers.logStep(message, status);
    }
  }

  /**
   * Get environment from ENV variable
   * Maps: prod -> APP, qa -> QA, qa2 -> QA, dev -> QA, app -> APP
   */
  getEnvironment() {
    const env = process.env.ENV || 'qa';
    const envMap = {
      'prod': 'APP',
      'qa'  : 'QA',
      'qa2' : 'QA',
      'dev' : 'QA',
      'prod2' : 'APP'
    };
    return envMap[env.toLowerCase()] || 'QA';
  }

  /**
   * Load saved credentials if they exist
   */
  async loadSavedCredentialsIfExist() {
    try {
      if (fs.existsSync(this.GOOGLESHEET_TOKEN_PATH)) {
        const content = fs.readFileSync(this.GOOGLESHEET_TOKEN_PATH, 'utf-8');
        const credentials = JSON.parse(content);
        return google.auth.fromJSON(credentials);
      }
    } catch (err) {
      this.log(`Error loading saved credentials: ${err.message}`, 'error');
      return null;
    }
  }

  /**
   * Save credentials to StoredCredential.json
   */
  async saveCredentials(client) {
    if (!fs.existsSync(this.AUTHORIZE_USER_TOKEN_PATH)) {
      throw new Error(`OAuth credentials file not found: ${this.AUTHORIZE_USER_TOKEN_PATH}`);
    }
    
    const content = fs.readFileSync(this.AUTHORIZE_USER_TOKEN_PATH, 'utf-8');
    const keys = JSON.parse(content);
    const key = keys.installed || keys.web;
    
    if (!key) {
      throw new Error('Invalid credentials.json format - missing "installed" or "web" key');
    }
    
    const payload = JSON.stringify({
      type: 'authorized_user',
      client_id: key.client_id,
      client_secret: key.client_secret,
      refresh_token: client.credentials.refresh_token,
    }, null, 2);
    
    fs.writeFileSync(this.GOOGLESHEET_TOKEN_PATH, payload);
  }

  /**
   * Authorize and return authenticated client using OAuth
   */
  async authorize() {
    let client = await this.loadSavedCredentialsIfExist();
    if (client) {
      this.log('Using saved OAuth credentials', 'success');
      return client;
    }

    this.log('Starting OAuth flow... Browser will open for authentication', 'info');
    this.log('Make sure you are added as a test user in Google Cloud Console', 'warning');
    client = await authenticate({
      scopes: this.SCOPES,
      keyfilePath: this.AUTHORIZE_USER_TOKEN_PATH,
    });

    if (client.credentials) {
      await this.saveCredentials(client);
      this.log('Credentials saved successfully', 'success');
    }
    return client;
  }

  /**
   * Get data from Google Sheet
   */
  async getSheetData(range) {
    try {
      const auth = await this.authorize();
      const sheets = google.sheets({ version: 'v4', auth });
      
      this.log(`Fetching data from sheet: ${this.SHEET_NAME}, range: ${range}`, 'info');
      
      const response = await sheets.spreadsheets.values.get({
        spreadsheetId: this.SPREADSHEET_ID,
        range: `${this.SHEET_NAME}!${range}`,
      });

      return response.data.values || [];
    } catch (error) {
      this.log(`Error fetching sheet data: ${error.message}`, 'error');
      throw error;
    }
  }

  /**
   * Pad row to match header size
   */
  padRow(row, expectedSize) {
    if (row.length < expectedSize) {
      return [...row, ...Array(expectedSize - row.length).fill(null)];
    }
    return row;
  }

  /**
   * Get credentials for a specific module
   * @param {string} moduleName - Module name to search for (e.g., 'CatalogPart')
   * @param {string} env - Environment (optional, defaults to getEnvironment() result)
   * @returns {Object} - { username, password, tenant, testOwner, customerEmail, environment, moduleName }
   */
  async getCredentials(moduleName = null, env = null) {
    const environment = env || this.getEnvironment();
    const range = 'A:Z';
    
    // Build column names based on environment
    const colUsername = `UserName-${environment}`;
    const colPassword = `Password-${environment}`;
    const colTenant = `${environment} TENANT`;
    const colTestOwner = 'TESTCASE OWNER';
    const colCustomerEmail = 'TESTER EMAIL';

    this.log('Getting credentials for:', 'info');
    this.log(`Module: ${moduleName}`, 'info');
    this.log(`Spreadsheet ID: ${this.SPREADSHEET_ID}`, 'info');
    this.log(`Sheet Name: ${this.SHEET_NAME}`, 'info');
    this.log(`Environment: ${environment}`, 'info');
    this.log(`Username Column: ${colUsername}`, 'info');
    this.log(`Password Column: ${colPassword}`, 'info');
    this.log(`Tenant Column: ${colTenant}`, 'info');
    this.log(`Test Owner Column: ${colTestOwner}`, 'info');
    this.log(`Customer Email Column: ${colCustomerEmail}`, 'info');

    const values = await this.getSheetData(range);
    
    if (!values || values.length === 0) {
      throw new Error(`No data found in Google Sheet: ${this.SHEET_NAME}`);
    }

    // First row is headers
    const headers = values[0];
    this.log(`Headers found: ${headers.join(', ')}`, 'info');

    // Find row index where ModulesName matches
    const rowIndex = values.findIndex((row, index) => 
      index > 0 && row[0]?.toString()?.trim()?.toLowerCase() === moduleName.toLowerCase()
    );

    if (rowIndex === -1) {
      throw new Error(`Module '${moduleName}' not found in sheet ${this.SHEET_NAME}`);
    }

    this.log(`Found module at row ${rowIndex + 1}`, 'success');

    // Get the row and pad it
    let row = values[rowIndex];
    row = this.padRow(row, headers.length);

    // Find column indices (case-insensitive)
    const usernameIndex = headers.findIndex(h => 
      h?.toString()?.trim()?.toLowerCase() === colUsername.toLowerCase()
    );
    const passwordIndex = headers.findIndex(h => 
      h?.toString()?.trim()?.toLowerCase() === colPassword.toLowerCase()
    );
    const tenantIndex = headers.findIndex(h => 
      h?.toString()?.trim()?.toLowerCase() === colTenant.toLowerCase()
    );
    const testOwnerIndex = headers.findIndex(h => 
      h?.toString()?.trim()?.toLowerCase() === colTestOwner.toLowerCase()
    );
    const customerEmailIndex = headers.findIndex(h => 
      h?.toString()?.trim()?.toLowerCase() === colCustomerEmail.toLowerCase()
    );

    if (usernameIndex === -1 || passwordIndex === -1) {
      throw new Error(`Required columns not found for environment: ${environment}`);
    }

    const credentials = {
      username: row[usernameIndex]?.toString() || '',
      password: row[passwordIndex]?.toString() || '',
      tenant: tenantIndex !== -1 ? row[tenantIndex]?.toString() || '' : '',
      testOwner: testOwnerIndex !== -1 ? row[testOwnerIndex]?.toString() || '' : '',
      customerEmail: customerEmailIndex !== -1 ? row[customerEmailIndex]?.toString() || '' : '',
      environment: environment,
      moduleName: moduleName
    };

    this.log(`Username: ${credentials.username}`, 'success');
    this.log(`Password: ${'*'.repeat(credentials.password.length)}`, 'success');
    this.log(`Tenant: ${credentials.tenant}`, 'success');
    this.log(`Test Owner: ${credentials.testOwner}`, 'success');
    this.log(`Customer Email: ${credentials.customerEmail}`, 'success');

    return credentials;
  }
}

module.exports = GoogleSheetsHelper;
