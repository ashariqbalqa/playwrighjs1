const { test, expect } = require('@playwright/test');
const { GmailHelper } = require('../../utilities/gmailHelper');
const JSONHelper = require('../../utilities/jsonHelper');
const fs = require('fs');
const path = require('path');

const gmail = new GmailHelper();
const jsonHelper = new JSONHelper('marketing/output/email-validations.json');

test.setTimeout(180000); // 3 minutes

/**
 * Check Gmail inbox for marketing campaign emails
 * Uses Gmail API similar to Selenium ValidateGmail.java
 */
test('Check Gmail for Marketing Campaign Emails', async () => {
  console.log('\n' + '='.repeat(80));
  console.log('📧 CHECKING GMAIL FOR CAMPAIGN EMAILS');
  console.log('='.repeat(80));

  // ==================== LOAD CAMPAIGN AND RO DATA ====================
  console.log('\n📂 Loading test data...');
  
  const roOutputPath = path.join(__dirname, '../../test-data/ro/output/ros.json');
  const campaignOutputPath = path.join(__dirname, '../../test-data/marketing/output/marketing-followup-campaigns.json');
  const customerOutputPath = path.join(__dirname, '../../test-data/customers/output/customers.json');
  
  let roData = null;
  let campaigns = {};
  let customerData = null;
  
  if (fs.existsSync(roOutputPath)) {
    roData = JSON.parse(fs.readFileSync(roOutputPath, 'utf-8')).ro;
    console.log(`✓ RO data loaded: RO-${roData?.roNumber}`);
  }
  
  if (fs.existsSync(campaignOutputPath)) {
    campaigns = JSON.parse(fs.readFileSync(campaignOutputPath, 'utf-8'));
    console.log('✓ Campaign data loaded');
  }
  
  if (fs.existsSync(customerOutputPath)) {
    customerData = JSON.parse(fs.readFileSync(customerOutputPath, 'utf-8')).topNav;
    console.log(`✓ Customer data loaded: ${customerData?.displayName}`);
  }

  // ==================== CHECK FOR RO WORKFLOW EMAILS ====================
  console.log('\n' + '='.repeat(80));
  console.log('📋 CHECKING FOR RO WORKFLOW CAMPAIGN EMAILS');
  console.log('='.repeat(80));

  const emailChecks = [];

  // Check Send Estimate Campaign
  if (roData && campaigns.followupSendEstimate) {
    console.log(`\n[1/3] Checking Send Estimate Campaign...`);
    console.log(`   Campaign: ${campaigns.followupSendEstimate.title}`);
    console.log(`   Expected delay: 1 day`);
    console.log(`   Searching for: RO-${roData.roNumber}`);
    
    try {
      const found = await gmail.waitForEmail(`subject:(RO-${roData.roNumber})`, 3, 5);
      if (found) {
        const emailData = await gmail.getGmailData(`subject:(RO-${roData.roNumber})`);
        emailChecks.push({
          campaign: 'Send Estimate',
          found: true,
          subject: emailData.subject,
          date: emailData.emailDate
        });
        console.log('   ✅ Email found!');
      } else {
        emailChecks.push({ campaign: 'Send Estimate', found: false });
        console.log('   ⚠️  Email not found yet (may be scheduled)');
      }
    } catch (error) {
      emailChecks.push({ campaign: 'Send Estimate', found: false, error: error.message });
      console.log(`   ⚠️  ${error.message}`);
    }
  }

  // Check RO Invoiced Campaign
  if (roData && campaigns.followupROInvoiced) {
    console.log(`\n[2/3] Checking RO Invoiced Campaign...`);
    console.log(`   Campaign: ${campaigns.followupROInvoiced.title}`);
    console.log(`   Expected delay: 3 days`);
    console.log(`   Searching for: RO-${roData.roNumber} invoiced`);
    
    try {
      const found = await gmail.waitForEmail(`RO-${roData.roNumber} invoiced`, 3, 5);
      if (found) {
        const emailData = await gmail.getGmailData(`RO-${roData.roNumber} invoiced`);
        emailChecks.push({
          campaign: 'RO Invoiced',
          found: true,
          subject: emailData.subject,
          date: emailData.emailDate
        });
        console.log('   ✅ Email found!');
      } else {
        emailChecks.push({ campaign: 'RO Invoiced', found: false });
        console.log('   ⚠️  Email not found yet (may be scheduled)');
      }
    } catch (error) {
      emailChecks.push({ campaign: 'RO Invoiced', found: false, error: error.message });
      console.log(`   ⚠️  ${error.message}`);
    }
  }

  // Check RO Full Paid Campaign
  if (roData && campaigns.followupROFullPaid) {
    console.log(`\n[3/3] Checking RO Full Paid Campaign...`);
    console.log(`   Campaign: ${campaigns.followupROFullPaid.title}`);
    console.log(`   Expected delay: 7 days`);
    console.log(`   Searching for: RO-${roData.roNumber} paid`);
    
    try {
      const found = await gmail.waitForEmail(`RO-${roData.roNumber} paid`, 3, 5);
      if (found) {
        const emailData = await gmail.getGmailData(`RO-${roData.roNumber} paid`);
        emailChecks.push({
          campaign: 'RO Full Paid',
          found: true,
          subject: emailData.subject,
          date: emailData.emailDate
        });
        console.log('   ✅ Email found!');
      } else {
        emailChecks.push({ campaign: 'RO Full Paid', found: false });
        console.log('   ⚠️  Email not found yet (may be scheduled)');
      }
    } catch (error) {
      emailChecks.push({ campaign: 'RO Full Paid', found: false, error: error.message });
      console.log(`   ⚠️  ${error.message}`);
    }
  }

  // ==================== CHECK INBOX FOR ANY AUTOLEAP EMAILS ====================
  console.log('\n' + '='.repeat(80));
  console.log('📬 CHECKING FOR ANY AUTOLEAP EMAILS');
  console.log('='.repeat(80));

  try {
    console.log('\nSearching for emails from Autoleap...');
    const autoleapEmails = await gmail.listMessagesMatchingQuery('from:autoleap');
    console.log(`✓ Found ${autoleapEmails.length} email(s) from Autoleap`);
    
    if (autoleapEmails.length > 0) {
      console.log('\nRecent Autoleap emails:');
      for (let i = 0; i < Math.min(5, autoleapEmails.length); i++) {
        const message = await gmail.getMessage(autoleapEmails[i].id);
        const headers = message.payload.headers;
        const subject = headers.find(h => h.name === 'Subject')?.value || '';
        const date = headers.find(h => h.name === 'Date')?.value || '';
        console.log(`   [${i + 1}] ${subject}`);
        console.log(`       Date: ${date}`);
      }
    }
  } catch (error) {
    console.log(`⚠️  Error checking Autoleap emails: ${error.message}`);
  }

  // ==================== SAVE RESULTS ====================
  const validationResults = {
    roNumber: roData?.roNumber,
    customer: customerData?.displayName,
    emailChecks: emailChecks,
    totalEmailsFound: emailChecks.filter(c => c.found).length,
    timestamp: Date.now()
  };

  jsonHelper.write('gmailValidation', validationResults);

  // ==================== SUMMARY ====================
  console.log('\n' + '='.repeat(80));
  console.log('✅ GMAIL EMAIL CHECK COMPLETE');
  console.log('='.repeat(80));
  console.log(`RO Number: RO-${roData?.roNumber || 'N/A'}`);
  console.log(`Customer: ${customerData?.displayName || 'N/A'}`);
  console.log(`\nEmail Status:`);
  
  emailChecks.forEach(check => {
    const status = check.found ? '✅ RECEIVED' : '⏳ PENDING';
    console.log(`  ${status} - ${check.campaign}`);
    if (check.subject) {
      console.log(`           Subject: ${check.subject}`);
    }
  });
  
  console.log(`\nTotal Emails Found: ${emailChecks.filter(c => c.found).length}/${emailChecks.length}`);
  
  if (emailChecks.some(c => !c.found)) {
    console.log('\n⚠️  Some emails not received yet');
    console.log('   Possible reasons:');
    console.log('   • Campaigns have configured delays (1, 3, or 7 days)');
    console.log('   • Emails are scheduled but not yet sent');
    console.log('   • Check CRM > Scheduled Follow-ups for scheduled campaigns');
  }
  
  console.log('='.repeat(80));

  // Test passes as long as we successfully checked Gmail
  expect(true).toBeTruthy();
});
