const { google } = require('googleapis');
const fs = require('fs');
const path = require('path');

async function getOAuthUrl() {
    const CREDENTIALS_PATH = path.join(__dirname, 'credentials/googlesheettoken.json');
    const SCOPES = ['https://www.googleapis.com/auth/spreadsheets.readonly'];
    
    const content = fs.readFileSync(CREDENTIALS_PATH, 'utf-8');
    const keys = JSON.parse(content);
    const key = keys.installed || keys.web;
    
    const oauth2Client = new google.auth.OAuth2(
        key.client_id,
        key.client_secret,
        'http://localhost:8888/oauth-authorized/google'
    );
    
    const authUrl = oauth2Client.generateAuthUrl({
        access_type: 'offline',
        scope: SCOPES,
        prompt: 'consent'
    });
    
    console.log('\n📋 OAuth Authentication URL:');
    console.log('\n' + authUrl);
    console.log('\n');
    console.log('Instructions:');
    console.log('1. Copy the URL above');
    console.log('2. Open it in incognito mode');
    console.log('3. Sign in with: hasan.customer.autoleap@gmail.com');
    console.log('4. Grant access');
    console.log('5. Copy the authorization code from the redirect URL');
    console.log('6. Come back here\n');
}

getOAuthUrl();
