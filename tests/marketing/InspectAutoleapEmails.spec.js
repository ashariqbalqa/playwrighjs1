const { test, expect } = require('@playwright/test');
const { GmailHelper } = require('../../utilities/gmailHelper');
const fs = require('fs');
const path = require('path');

test.setTimeout(120000);

/**
 * Inspect Autoleap emails to see their full content
 */
test('Inspect Autoleap Emails', async () => {
  console.log('\n' + '='.repeat(80));
  console.log('🔍 INSPECTING AUTOLEAP EMAILS');
  console.log('='.repeat(80));

  const gmail = new GmailHelper();

  // Load RO data to compare
  const roOutputPath = path.join(__dirname, '../../test-data/ro/output/ros.json');
  let roData = null;
  if (fs.existsSync(roOutputPath)) {
    roData = JSON.parse(fs.readFileSync(roOutputPath, 'utf-8')).ro;
    console.log(`\n📋 RO Data loaded: RO-${roData?.roNumber}`);
  }

  // Search for Autoleap emails
  console.log('\n🔍 Searching for Autoleap emails...');
  const messages = await gmail.listMessagesMatchingQuery('from:autoleap OR from:myautoleap');
  console.log(`✓ Found ${messages.length} email(s)`);

  if (messages.length === 0) {
    console.log('\n⚠️  No Autoleap emails found');
    return;
  }

  console.log('\n' + '='.repeat(80));
  console.log('📧 EMAIL DETAILS');
  console.log('='.repeat(80));

  for (let i = 0; i < messages.length; i++) {
    const message = await gmail.getMessage(messages[i].id);
    const headers = message.payload.headers;
    
    const subject = headers.find(h => h.name === 'Subject')?.value || '(no subject)';
    const from = headers.find(h => h.name === 'From')?.value || '';
    const to = headers.find(h => h.name === 'To')?.value || '';
    const date = headers.find(h => h.name === 'Date')?.value || '';
    
    console.log(`\n[${ i + 1}/${messages.length}] ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`);
    console.log(`📨 Subject: ${subject}`);
    console.log(`👤 From: ${from}`);
    console.log(`📬 To: ${to}`);
    console.log(`📅 Date: ${date}`);
    console.log(`🔧 MIME Type: ${message.payload.mimeType}`);
    
    // Extract email body
    let body = '';
    let htmlBody = '';
    
    function extractBody(parts) {
      if (!parts) return;
      
      for (const part of parts) {
        if (part.mimeType === 'text/plain' && part.body && part.body.data) {
          body = Buffer.from(part.body.data, 'base64').toString('utf-8');
        } else if (part.mimeType === 'text/html' && part.body && part.body.data) {
          htmlBody = Buffer.from(part.body.data, 'base64').toString('utf-8');
        } else if (part.parts) {
          // Recursively check nested parts (multipart)
          extractBody(part.parts);
        }
      }
    }
    
    if (message.payload.body && message.payload.body.data) {
      body = Buffer.from(message.payload.body.data, 'base64').toString('utf-8');
    } else if (message.payload.parts) {
      extractBody(message.payload.parts);
    }
    
    // Use HTML body if plain text is not available
    if (!body && htmlBody) {
      body = htmlBody;
    }
    
    // Check if RO number appears in the full email body
    const roNumberFound = roData && (
      body.includes(`RO-${roData.roNumber}`) || 
      body.includes(roData.roNumber.toString()) ||
      body.includes(`#${roData.roNumber}`)
    );
    
    if (roNumberFound && roData) {
      console.log(`\n✅ THIS EMAIL CONTAINS RO-${roData.roNumber}!`);
      
      // Find and show context around RO number
      const searchTerms = [`RO-${roData.roNumber}`, roData.roNumber.toString(), `#${roData.roNumber}`];
      for (const term of searchTerms) {
        const index = body.indexOf(term);
        if (index !== -1) {
          const start = Math.max(0, index - 200);
          const end = Math.min(body.length, index + 200);
          const context = body.substring(start, end);
          
          console.log('\n📄 Context around RO number:');
          console.log('─'.repeat(80));
          console.log(context.replace(/\s+/g, ' ').trim());
          console.log('─'.repeat(80));
          break;
        }
      }
    } else {
      console.log(`\n⚠️  RO-${roData?.roNumber || 'N/A'} not found in this email`);
      
      // Show preview of body for context
      const cleanBody = body.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
      const preview = cleanBody.substring(0, 300);
      if (preview) {
        console.log('\n📄 Email Content Preview (text only):');
        console.log('─'.repeat(80));
        console.log(preview + (cleanBody.length > 300 ? '...' : ''));
        console.log('─'.repeat(80));
      }
    }
  }

  console.log('\n' + '='.repeat(80));
  console.log('✅ INSPECTION COMPLETE');
  console.log('='.repeat(80));

  expect(messages.length).toBeGreaterThan(0);
});
