# Service Account Setup - Step by Step

## Why Service Account?
Your OAuth app "JmeterIntegration" is restricted to organization users only. Service accounts bypass this restriction and work perfectly for automation.

## Setup Steps (5 minutes):

### 1. Go to Service Accounts Page
Open this link:
```
https://console.cloud.google.com/iam-admin/serviceaccounts?project=mercurial-kit-337715
```

### 2. Create Service Account
- Click **"+ CREATE SERVICE ACCOUNT"** (blue button at top)
- **Service account name:** `playwright-sheets-reader`
- **Service account ID:** (auto-filled, leave as is)
- **Description:** "Read credentials from Google Sheets for Playwright tests"
- Click **"CREATE AND CONTINUE"**

### 3. Skip Roles (Optional)
- On "Grant this service account access to project" screen
- Click **"CONTINUE"** (no role needed)

### 4. Skip User Access (Optional)
- On "Grant users access to this service account" screen
- Click **"DONE"**

### 5. Create JSON Key
- You'll see the service account list
- Click on **playwright-sheets-reader@mercurial-kit-337715.iam.gserviceaccount.com**
- Go to **"KEYS"** tab
- Click **"ADD KEY"** → **"Create new key"**
- Select **"JSON"**
- Click **"CREATE"**
- A JSON file will download automatically

### 6. Save the JSON File
- Rename the downloaded file to: **service-account.json**
- Move it to: `/Users/hasanfarooq/Desktop/playwright/credentials/service-account.json`

### 7. Share Your Google Sheet
- Open the downloaded service-account.json file
- Find and **copy** the `client_email` field (looks like: `playwright-sheets-reader@mercurial-kit-337715.iam.gserviceaccount.com`)
- Open your Google Sheet:
  ```
  https://docs.google.com/spreadsheets/d/1cmxIKQEojRy7wXqS_kyDoHMDogTs7JzPKJLHEYum8nw
  ```
- Click **"Share"** button (top right)
- Paste the service account email
- Set permission to **"Viewer"**
- **Uncheck** "Notify people"
- Click **"Share"**

### 8. Test It
Run this command:
```bash
ENV=qa node test-google-sheets.js
```

Expected output:
```
✓ Using service account authentication
📊 Fetching data from sheet: PROFILE-ALI, range: A:Z
✓ Username: hasan@myautoleap.com
✅ Google Sheets integration working correctly!
```

## Troubleshooting

**Error: "Service account authorization failed"**
- Make sure service-account.json is in the credentials/ folder
- Check the JSON file is valid

**Error: "The caller does not have permission"**
- Make sure you shared the sheet with the service account email
- Check the service account email is correct

**Still having issues?**
Let me know and I'll help debug!
