require('dotenv').config();
const { GmailHelper } = require('../utilities/gmailHelper');

/**
 * Complete Gmail Utility Examples
 * All methods from Groovy GmailUtility.groovy implemented in JavaScript
 */

async function demonstrateAllMethods() {
  const gmail = new GmailHelper();
  
  console.log('╔════════════════════════════════════════════╗');
  console.log('║   Gmail Utility - All Methods Demo        ║');
  console.log('╚════════════════════════════════════════════╝\n');

  try {
    // ===== EMAIL RETRIEVAL METHODS =====
    console.log('📧 EMAIL RETRIEVAL METHODS\n');
    
    // 1. Get by index
    console.log('1. getGmailDataByIndex(0)');
    const emailByIndex = await gmail.getGmailDataByIndex(0);
    console.log(`   Subject: ${emailByIndex.subject}`);
    console.log(`   Has Attachment: ${emailByIndex.AttachmentExists}\n`);
    
    // 2. Get by search key
    console.log('2. getGmailDataBySearchKey("test")');
    const emailBySearch = await gmail.getGmailDataBySearchKey('test');
    console.log(`   Subject: ${emailBySearch.subject}\n`);
    
    // 3. Get by subject
    console.log('3. getGmailDataBySearchSubject("Invoice")');
    const emailBySubject = await gmail.getGmailDataBySearchSubject('Invoice');
    console.log(`   Subject: ${emailBySubject.subject}\n`);
    
    // 4. Get by query
    console.log('4. getGmailDataByQuery("is:unread")');
    const emailByQuery = await gmail.getGmailDataByQuery('is:unread');
    console.log(`   Subject: ${emailByQuery.subject}\n`);

    // ===== COUNT METHODS =====
    console.log('\n📊 COUNT METHODS\n');
    
    // 5. Get inbox count
    console.log('5. getInboxEmailCount()');
    const inboxCount = await gmail.getInboxEmailCount();
    console.log(`   Inbox: ${inboxCount} emails\n`);
    
    // 6. Get all email count
    console.log('6. getAllEmailCount()');
    const allCount = await gmail.getAllEmailCount();
    console.log(`   Total: ${allCount} emails\n`);
    
    // 7. Get folder count
    console.log('7. getEmailCountSpecificFolder("INBOX")');
    const folderCount = await gmail.getEmailCountSpecificFolder('INBOX');
    console.log(`   INBOX folder: ${folderCount} emails\n`);

    // ===== LABEL MANAGEMENT =====
    console.log('\n🏷️  LABEL MANAGEMENT METHODS\n');
    
    // 8. Create label
    console.log('8. createLabelIfNotExists("TestLabel")');
    await gmail.createLabelIfNotExists('TestLabel');
    console.log('   ✓ Label created or already exists\n');
    
    // 9. Get folder ID
    console.log('9. getFolderId("TestLabel")');
    const folderId = await gmail.getFolderId('TestLabel');
    console.log(`   Label ID: ${folderId}\n`);

    // ===== HTML & LINK EXTRACTION =====
    console.log('\n🔗 HTML & LINK EXTRACTION\n');
    
    console.log('10. Extract HTML and Links from email');
    if (emailByIndex.htmlbody && emailByIndex.htmlbody !== 'no data found') {
      console.log(`   HTML Body length: ${emailByIndex.htmlbody.length}`);
      console.log(`   Link 1: ${emailByIndex.link1}`);
      console.log(`   Link 2: ${emailByIndex.link2}\n`);
    }

    // ===== ATTACHMENT CHECK =====
    console.log('\n📎 ATTACHMENT METHODS\n');
    
    console.log('11. attachmentExists()');
    if (emailByIndex.messageId) {
      const hasAttachment = await gmail.attachmentExists(emailByIndex.messageId);
      console.log(`   Has attachment: ${hasAttachment}\n`);
    }

    // ===== MOVE OPERATIONS (COMMENTED OUT FOR SAFETY) =====
    console.log('\n📬 MOVE OPERATIONS (Examples - Commented Out)\n');
    
    console.log('12. moveSelectedEmailsToSpecificFolderFromInbox()');
    console.log('   Usage: await gmail.moveSelectedEmailsToSpecificFolderFromInbox("Archive", "from:test@example.com")');
    console.log('   (Commented out for safety)\n');
    
    console.log('13. moveAllEmailsToSpecificFolderFromInbox()');
    console.log('   Usage: await gmail.moveAllEmailsToSpecificFolderFromInbox("Backup")');
    console.log('   (Commented out for safety)\n');
    
    console.log('14. moveSelectedEmailsToSpecificFolderFromSpecific()');
    console.log('   Usage: await gmail.moveSelectedEmailsToSpecificFolderFromSpecific("INBOX", "Archive", "subject:test")');
    console.log('   (Commented out for safety)\n');

    // ===== DELETE OPERATIONS (COMMENTED OUT FOR SAFETY) =====
    console.log('\n🗑️  DELETE OPERATIONS (Examples - Commented Out)\n');
    
    console.log('15. deleteEmailByIndex()');
    console.log('   Usage: await gmail.deleteEmailByIndex(0)');
    console.log('   (Commented out for safety)\n');
    
    console.log('16. deleteEmailsByDate()');
    console.log('   Usage: await gmail.deleteEmailsByDate("2024/01/01")');
    console.log('   (Commented out for safety)\n');
    
    console.log('17. deleteEmailsFromFolder()');
    console.log('   Usage: await gmail.deleteEmailsFromFolder("OldEmails")');
    console.log('   (Commented out for safety)\n');
    
    console.log('18. deleteEmailsFromFolderByDate()');
    console.log('   Usage: await gmail.deleteEmailsFromFolderByDate("Archive", "2024/01/01")');
    console.log('   (Commented out for safety)\n');
    
    console.log('19. deleteAllEmails()');
    console.log('   Usage: await gmail.deleteAllEmails()');
    console.log('   ⚠️  EXTREME CAUTION - Deletes ALL emails!\n');

    // ===== CLEANUP =====
    console.log('\n🧹 CLEANUP\n');
    
    console.log('20. deleteLabel("TestLabel")');
    await gmail.deleteLabel('TestLabel');
    console.log('   ✓ Test label deleted\n');

    console.log('\n╔════════════════════════════════════════════╗');
    console.log('║  ✅ All method demonstrations complete!    ║');
    console.log('╚════════════════════════════════════════════╝\n');

    console.log('📝 SUMMARY OF AVAILABLE METHODS:\n');
    console.log('Email Retrieval:');
    console.log('  • getGmailDataByIndex(index)');
    console.log('  • getGmailDataBySearchKey(searchKey)');
    console.log('  • getGmailDataBySearchSubject(subject)');
    console.log('  • getGmailDataByQuery(query)');
    
    console.log('\nCounts:');
    console.log('  • getInboxEmailCount()');
    console.log('  • getAllEmailCount()');
    console.log('  • getEmailCountSpecificFolder(folderName)');
    
    console.log('\nLabel Management:');
    console.log('  • createLabelIfNotExists(labelName)');
    console.log('  • createLabel(labelName)');
    console.log('  • deleteLabel(labelName)');
    console.log('  • getFolderId(folderName)');
    
    console.log('\nMove Operations:');
    console.log('  • moveSelectedEmailsToSpecificFolderFromInbox(destination, query)');
    console.log('  • moveAllEmailsToSpecificFolderFromInbox(destination)');
    console.log('  • moveSelectedEmailsToSpecificFolderFromSpecific(source, destination, query)');
    
    console.log('\nDelete Operations:');
    console.log('  • deleteEmailByIndex(index)');
    console.log('  • deleteEmailsByDate(dateString)');
    console.log('  • deleteEmailsFromFolder(folderName)');
    console.log('  • deleteEmailsFromFolderByDate(folderName, dateString)');
    console.log('  • deleteAllEmails()');
    
    console.log('\nHTML & Links:');
    console.log('  • extractHtmlBody(message)');
    console.log('  • extractLinks(htmlBody)');
    console.log('  • getLinkByText(message, linkText)');
    console.log('  • attachmentExists(messageId)');
    
    console.log('\nUtility:');
    console.log('  • returnNoData()');
    console.log('  • sleep(ms)\n');

  } catch (error) {
    console.error('\n❌ Error:', error.message);
    console.error('\nTroubleshooting:');
    console.error('  1. Ensure .env has CUSTOMER_EMAIL set');
    console.error('  2. Check credentials file exists');
    console.error('  3. Delete token file if authentication fails\n');
  }
}

// Example: Using specific methods
async function specificExamples() {
  const gmail = new GmailHelper();
  
  console.log('\n═══════════════════════════════════════════════');
  console.log('SPECIFIC USE CASE EXAMPLES');
  console.log('═══════════════════════════════════════════════\n');
  
  // Example 1: Find RO email and extract link
  console.log('Example 1: Find RO email and extract link');
  const roEmail = await gmail.getGmailDataBySearchKey('RO-');
  if (roEmail.subject !== 'no data found') {
    console.log(`  Found: ${roEmail.subject}`);
    console.log(`  Link: ${roEmail.link1}\n`);
  }
  
  // Example 2: Check unread emails
  console.log('Example 2: Get unread email');
  const unreadEmail = await gmail.getGmailDataByQuery('is:unread');
  console.log(`  Subject: ${unreadEmail.subject}\n`);
  
  // Example 3: Move emails (commented out)
  console.log('Example 3: Move old emails to archive (commented)');
  console.log('  // await gmail.moveSelectedEmailsToSpecificFolderFromInbox("Archive", "older_than:30d");\n');
  
  // Example 4: Get folder statistics
  console.log('Example 4: Get email statistics');
  const stats = {
    inbox: await gmail.getInboxEmailCount(),
    total: await gmail.getAllEmailCount(),
  };
  console.log(`  Inbox: ${stats.inbox}`);
  console.log(`  Total: ${stats.total}\n`);
}

// Run examples
async function main() {
  console.clear();
  await demonstrateAllMethods();
  await specificExamples();
  
  console.log('═══════════════════════════════════════════════');
  console.log('To use in your tests:');
  console.log('  const { GmailHelper } = require("../utilities/gmailHelper");');
  console.log('  const gmail = new GmailHelper();');
  console.log('  const email = await gmail.getGmailDataBySearchKey("RO-12345");');
  console.log('═══════════════════════════════════════════════\n');
}

if (require.main === module) {
  main();
}

module.exports = { demonstrateAllMethods, specificExamples };
