const { test, expect } = require('@playwright/test');
const { GmailHelper } = require('../../utilities/gmailHelper');

test.setTimeout(60000);

/**
 * Verify Gmail API connection and check account info
 */
test('Verify Gmail API Connection', async () => {
  console.log('\n' + '='.repeat(80));
  console.log('🔐 VERIFYING GMAIL API CONNECTION');
  console.log('='.repeat(80));

  const gmail = new GmailHelper();

  // Get Gmail service
  console.log('\n[1] Authenticating with Gmail API...');
  const service = await gmail.getService();
  console.log('✓ Successfully authenticated');

  // Get user profile info
  console.log('\n[2] Getting user profile information...');
  try {
    const profile = await service.users.getProfile({ userId: 'me' });
    console.log('✓ Connected Gmail account:', profile.data.emailAddress);
    console.log('  Messages in mailbox:', profile.data.messagesTotal);
    console.log('  Threads in mailbox:', profile.data.threadsTotal);
  } catch (error) {
    console.log('⚠️  Could not fetch profile:', error.message);
  }

  // Get total email count
  console.log('\n[3] Checking inbox...');
  const totalMails = await gmail.getTotalCountOfMails();
  console.log(`✓ Total emails in inbox: ${totalMails}`);

  // List recent emails (last 10)
  console.log('\n[4] Fetching recent emails...');
  try {
    const messages = await gmail.listMessagesMatchingQuery('is:inbox');
    console.log(`✓ Found ${messages.length} inbox messages`);
    
    if (messages.length > 0) {
      console.log('\n📬 Recent inbox emails:');
      const recentCount = Math.min(10, messages.length);
      
      for (let i = 0; i < recentCount; i++) {
        const message = await gmail.getMessage(messages[i].id);
        const headers = message.payload.headers;
        const subject = headers.find(h => h.name === 'Subject')?.value || '(no subject)';
        const from = headers.find(h => h.name === 'From')?.value || '(unknown sender)';
        const date = headers.find(h => h.name === 'Date')?.value || '';
        
        console.log(`\n[${i + 1}] ${subject}`);
        console.log(`    From: ${from}`);
        console.log(`    Date: ${date}`);
      }
    } else {
      console.log('\n⚠️  Inbox is empty');
    }
  } catch (error) {
    console.log('⚠️  Error fetching emails:', error.message);
  }

  // Search for Autoleap emails
  console.log('\n[5] Searching for Autoleap emails...');
  try {
    const autoleapEmails = await gmail.listMessagesMatchingQuery('from:autoleap OR from:myautoleap');
    console.log(`✓ Found ${autoleapEmails.length} email(s) from Autoleap`);
    
    if (autoleapEmails.length > 0) {
      console.log('\n📧 Autoleap emails:');
      const count = Math.min(5, autoleapEmails.length);
      
      for (let i = 0; i < count; i++) {
        const message = await gmail.getMessage(autoleapEmails[i].id);
        const headers = message.payload.headers;
        const subject = headers.find(h => h.name === 'Subject')?.value || '(no subject)';
        const date = headers.find(h => h.name === 'Date')?.value || '';
        
        console.log(`\n[${i + 1}] ${subject}`);
        console.log(`    Date: ${date}`);
      }
    } else {
      console.log('\n⚠️  No Autoleap emails found in this account');
      console.log('    This might not be the correct Gmail account for receiving campaign emails');
    }
  } catch (error) {
    console.log('⚠️  Error searching for Autoleap emails:', error.message);
  }

  console.log('\n' + '='.repeat(80));
  console.log('✅ GMAIL CONNECTION VERIFICATION COMPLETE');
  console.log('='.repeat(80));

  expect(totalMails).toBeGreaterThanOrEqual(0);
});
